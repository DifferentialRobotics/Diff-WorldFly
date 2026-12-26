"""Run a paired set of city flights against the local server with a saved browser profile."""
import argparse
import base64
import json
import math
import time
from collections import Counter
from pathlib import Path

from playwright.sync_api import sync_playwright


URL = ("http://127.0.0.1:8080/?panoProfile=flight&perfProfile=demo30"
       "&tileRequestsPerServer=12&panoPreloadRequired=0"
       "&flightPreloadRadius=400&flightPreloadViewTimeoutMs=6500&flightPreloadViewAttempts=3")


def expose_goal(route):
    # Test page only. Route through the same height and clearance checks as G.
    response = route.fetch()
    route.fulfill(response=response, body=response.text() +
                  "\nwindow.testOrigin = ([lon,lat]) => {"
                  "world.setOrigin(world.Cesium.Cartographic.fromDegrees(lon,lat));"
                  "spawnPoint={x:0,y:spawnAltitudeMeters,z:0};world.updateSpawnMarker(spawnPoint);};"
                  "\nwindow.testTiles = () => {const t=world._panoramaTileset, l=world._panoramaTileLoadState;"
                  "return {frame: panoramaSensor._rgbFrameId, dark:panoramaSensor.darkPanorama,"
                  "capturing:panoramaSensor.capturing, timeouts:panoramaSensor.captureTimeouts,"
                  "retries:panoramaSensor.captureRetries, active:panoramaSensor.active,"
                  "inputIssue:panoramaSensor.inputIssue, inputFrame:testInput()?.frameId,"
                  "readyFaces:testInput()?.rgbReadyFaces, visible:document.visibilityState,"
                  "pending:l?.pending, processing:l?.processing, errors:l?.errorCount,"
                  "loaded:t?.tilesLoaded, ready:t?.statistics?.numberOfTilesWithContentReady,"
                  "position:[__drone.x,__drone.y,__drone.z]};};"
                  "\nwindow.testInput = () => panoramaSensor._perceptionFrame;"
                  "\nwindow.testReady = () => {const f = testInput();"
                  "return !!f?.rgbFrameComplete && f.rgbTilesReady && f.rgbReadyFaces === 6"
                  " && !f.rgbTileError && !panoramaSensor.inputIssue;};"
                  "\nwindow.testPolar = () => panoramaSensor.getDepthPolarScan();"
                  "\nwindow.testRay = (origin,dir) => {const status={};"
                  "const hit=world.pickLocalRay(origin,dir,20,status);"
                  "return {completed:status.completed,distance:hit?.distance??null};};"
                  "\nwindow.testClear = (x,z) => world.validateGoalPlacement({x,y:drone.y,z},{collisionRadius:drone.collisionRadius});"
                  "\nwindow.testHeight = (x,z) => world.sampleHeightAtLocal(x,z,0.5);"
                  "\nwindow.testGoal = (x,z,speed) => {"
                  "if(!tryBeginFixedGoal({x,z})) return false;"
                  "if(speed>0){const length=Math.hypot(x,z);drone.vx=speed*x/length;drone.vz=speed*z/length;}"
                  "return true;};"
                  "\nwindow.testOverlap = flag => { panoramaSensor._planningOverlap = flag };"
                  "\nwindow.testSchedule = n => {world.skipCollisionOverlays=!!(n&1);world.setScheduledRendering(!!(n&2));"
                  "return !!world.viewer.dataSourceDisplay?.defaultDataSource?._primitives;};"
                  "\nwindow.testReset = () => {resetFlightControlClock(); drone.reset(); controller.armed=true;};")


def sample_route(page, goal, altitude):
    """Check for a raised center or flanking geometry at the simulated flight height."""
    x, z = goal
    length = math.hypot(x, z)
    sections = []
    for i in range(1, 11):
        offset = i / 11
        points = [[offset*x - side*z/length, offset*z + side*x/length] for side in (-10, 0, 10)]
        heights = page.evaluate("points=>points.map(([x,z])=>testHeight(x,z))", points)
        sections.append([None if y is None else round(y - altitude, 2) for y in heights])
    blocked = sum(y is not None and y > 0 for _, y, _ in sections)
    narrow = sum(None not in row and row[0] > 0 and row[2] > 0 and row[1] < 0 for row in sections)
    return dict(sections=sections, blocked=blocked, narrow=narrow)


def audit_depth(page, path):
    # Static diagnostic only. Never feed the reference rays into the planner.
    # Pair the frozen upload with its scan. The live canvas can already be
    # several frames ahead by the time the response arrives. Sample between
    # animation frames too, before the next render advances the upload ID.
    pair = page.wait_for_function("""() => {
        const f = testInput(), scan = testPolar();
        if (!f || !scan?.scan?.metric || f.frameId !== scan.frameId ||
            !testReady()) return false;
        return {f,scan};
    }""", timeout=120000, polling=25)
    frame, png = pair.evaluate("""async ({f,scan}) => {
        const c = document.createElement('canvas');
        c.width = f.projectionConfig.rgbWidth;
        c.height = f.projectionConfig.rgbHeight;
        const ctx = c.getContext('2d', {alpha:false});
        if (f.rgb.type === 'image/jpeg') {
            const bitmap = await createImageBitmap(f.rgb);
            ctx.drawImage(bitmap,0,0);
            bitmap.close();
        } else {
            const rgba = new Uint8ClampedArray(await f.rgb.arrayBuffer());
            ctx.putImageData(new ImageData(rgba, c.width, c.height),0,0);
        }
        return [{...scan, rgbFrameId:f.frameId, rgbTilesReady:f.rgbTilesReady,
                 rgbReadyFaces:f.rgbReadyFaces}, c.toDataURL('image/png').split(',')[1]];
    }""")
    pair.dispose()
    path.with_suffix('.png').write_bytes(base64.b64decode(png, validate=True))
    scan = frame['scan']
    directions = []
    for index, estimate in enumerate(scan['values']):
        angle = scan['angleStartDeg'] + index * scan['angleStepDeg']
        bearing = math.radians(angle - frame['captureYawDeg'])
        direction = dict(x=math.sin(bearing), y=0, z=-math.cos(bearing))
        directions.append((angle, estimate, direction))
    hits = page.evaluate("([p,dirs])=>dirs.map(d=>testRay(p,d))",
                         [frame['capturePosition'], [row[2] for row in directions]])
    rows = [dict(angle=angle, estimate=estimate, **hit)
            for (angle, estimate, _), hit in zip(directions, hits, strict=True)]
    path.write_text(json.dumps(dict(frame=frame, rays=rows), indent=2))
    print("audit", len(rows), "bins,", sum(r['distance'] is not None for r in rows), "hits")


def observe(page, folder, seconds):
    start = time.monotonic()
    folder.mkdir(exist_ok=False)
    with (folder / 'tiles.jsonl').open('w') as log:
        index = 0
        while True:
            sample = page.evaluate("testTiles()")
            sample['elapsed'] = time.monotonic() - start
            sample['index'] = index
            print(json.dumps(sample), file=log, flush=True)
            data = page.evaluate("document.getElementById('panorama-rgb-canvas').toDataURL().split(',')[1]")
            (folder / f'rgb-{index:04d}.png').write_bytes(base64.b64decode(data, validate=True))
            if index % 5 == 0:
                page.screenshot(path=str(folder / f'view-{index:04d}.jpg'), quality=80)
            if sample['elapsed'] >= seconds:
                break
            page.wait_for_timeout(1000)
            index += 1


def wait_for_panorama(page, output, timeout_s):
    # Sample in the page while waiting for a possibly brief all-ready frame.
    # Only store numerical diagnostics, never request URLs or browser state.
    page.evaluate("""() => {
        window.panoramaSamples = [];
        window.samplePanorama = () => panoramaSamples.push({...testTiles(), atMs:performance.now()});
        samplePanorama();
        window.panoramaTimer = setInterval(samplePanorama, 1000);
    }""")
    try:
        page.wait_for_function("()=>testReady()", timeout=timeout_s * 1000)
    finally:
        if not page.is_closed():
            samples = page.evaluate("""() => {
                clearInterval(panoramaTimer);
                samplePanorama();
                return panoramaSamples;
            }""")
            (output / "panorama-warmup.json").write_text(json.dumps(samples, indent=2))


def run(page, args):
    page.route("**/src/main.js*", expose_goal)
    url = (f"{URL}&navigationGuard={args.guard}&panoramaTileSse={args.panorama_sse}"
           f"&panoRetainRequests={int(args.retain_requests)}")
    print("Opening simulator", flush=True)
    page.goto(url, wait_until="domcontentloaded")
    page.wait_for_function("typeof window.googleTilesFlightStart==='function'")
    if not page.is_visible("#cesium-token-clear"):
        raise RuntimeError("Set the ion token in the local browser profile first")
    page.click("#file-picker-btn")
    page.wait_for_selector("#placement-overlay", state="visible", timeout=45000)
    page.wait_for_timeout(2000)
    if args.origin:
        page.evaluate("p=>testOrigin(p)", args.origin)
    else:
        page.keyboard.down("i")
        page.mouse.click(680, 384)
        page.keyboard.up("i")
    page.wait_for_timeout(900)
    if args.absolute:
        page.click("#spawn-altitude-panel summary")
        page.check("#spawn-absolute")
    page.fill("#spawn-altitude-input", str(args.height))
    print("Loading city", flush=True)
    page.keyboard.press("o")
    page.wait_for_selector("#view-choice-overlay", state="visible", timeout=600000)
    print("Starting third-person view", flush=True)
    page.click('[data-view-choice="third"]')
    page.wait_for_function("()=>testTiles().active || document.querySelector('#placement-overlay').classList.contains('visible')", timeout=15000)
    if not page.evaluate("()=>testTiles().active"):
        raise RuntimeError("Flight did not start. Check the final spawn altitude and clearance.")
    if not page.is_checked("#panorama-toggle"):
        raise RuntimeError("Enable Panorama preview before benchmarking.")
    page.wait_for_timeout(4000)
    original = page.input_value("#flight-mode-select")
    try:
        page.keyboard.press("Tab")
        page.select_option("#flight-mode-select", "so3")
        page.keyboard.press("Tab")
        page.wait_for_timeout(3000)
        spawn = page.evaluate('()=>[__drone._spawnX,__drone._spawnY,__drone._spawnZ]')
        print("spawn", spawn, flush=True)
        if args.observe:
            observe(page, args.output / 'observation', args.observe)
        print("Waiting for six ready faces and a non-dark panorama", flush=True)
        wait_for_panorama(page, args.output, args.warmup_timeout)
        if args.audit_depth:
            audit_depth(page, args.output / "depth-audit.json")
            if args.audit_only:
                return
            page.wait_for_timeout(1200)
        candidates = []
        for goal in [args.goal, *args.alternate]:
            check = page.evaluate("([x,z])=>testClear(x,z)", goal)
            print("goal", goal, check.get("reason"), flush=True)
            if check["valid"]:
                profile = sample_route(page, goal, spawn[1]) if args.stress else {}
                candidates.append(dict(goal=goal, profile=profile))
                if not args.stress:
                    break
        if not candidates:
            raise RuntimeError("No valid destination")
        selected = max(candidates, key=lambda row: (row['profile'].get('narrow', 0),
                                                    row['profile'].get('blocked', 0)))
        goal = selected["goal"]
        print("route", selected, flush=True)
        for index, mode in enumerate(args.order):
            guard = args.guards[index] if args.guards else args.guard
            if args.guards:
                page.evaluate("""mode => {
                    const url = new URL(location.href);
                    url.searchParams.set('navigationGuard', mode);
                    history.replaceState(history.state, '', url);
                }""", guard)
            if args.schedule:
                available = page.evaluate("n=>testSchedule(n)", int(args.schedule[index]))
                print("schedule", args.schedule[index], "overlay collection", available, flush=True)
            if args.overlap:
                page.evaluate("flag=>testOverlap(flag)", int(args.overlap[index]))
            page.evaluate("testReset()")
            page.wait_for_timeout(1600)
            page.evaluate("(m)=>{__drone.trackingMode=m;__drone.cameraTiltAngle=-28}", mode)
            page.wait_for_timeout(900)
            if not page.evaluate('s=>Math.hypot(__drone.x-s[0],__drone.y-s[1],__drone.z-s[2])<0.1', spawn):
                current = page.evaluate("()=>[__drone.x,__drone.y,__drone.z,testHeight(0,0)]")
                raise RuntimeError(f"Spawn reset failed at {current}, expected {spawn}")
            with page.expect_download(timeout=65000) as pending:
                if not page.evaluate("([x,z,v])=>testGoal(x,z,v)", [*goal,args.initial_speed]):
                    raise RuntimeError("Goal rejected by scene validation")
                for _ in range(42):
                    page.wait_for_timeout(1000)
                    if not page.evaluate("!!__drone._idealGoal"):
                        break
                else:
                    page.keyboard.press("c")
            download = pending.value
            path = args.output / (mode + "-" + Path(download.suggested_filename).name)
            if args.overlap:
                path = path.with_name(f"{index:02d}-overlap{args.overlap[index]}-{path.name}")
            if args.schedule:
                path = path.with_name(f"{index:02d}-schedule{args.schedule[index]}-{path.name}")
            download.save_as(path)
            data = json.loads(path.read_text())
            metadata = dict(guard=guard, overlap=int(args.overlap[index]) if args.overlap else 0, origin=args.origin, spawn=spawn, initialSpeed=args.initial_speed, selected=selected,
                            panoramaSse=args.panorama_sse, retainRequests=args.retain_requests,
                            candidates=candidates, order=args.order, index=index, schedule=args.schedule)
            path.with_suffix(".meta").write_text(json.dumps(metadata, indent=2))
            if data.get("trackingMode") != mode:
                raise RuntimeError("Unexpected controller in flight log")
            print(mode, data["arrived"], len(data["collisions"]), data["endDistanceM"], flush=True)
            page.wait_for_timeout(1400)
    finally:
        page.locator("#flight-mode-select").evaluate(
            "(e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}", original)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", type=float, nargs=2, default=[-14.346, -205.758])
    parser.add_argument("--alternate", action="append", type=float, nargs=2, default=[])
    parser.add_argument("--order", default="ABCDE")
    parser.add_argument("--warmup-timeout", type=int, default=120, help="Maximum seconds to wait for all six panorama faces")
    parser.add_argument("--profile", type=Path, default=Path(".chrome-mindcloud-flight"))
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--chrome", default="/usr/bin/google-chrome")
    parser.add_argument("--overlap", help="One 0 (serial), 1 (fixed overlap) 2 (adaptive overlap) 3 (on reply) or 4 (frame budget) per flight in --order")
    parser.add_argument("--origin", type=float, nargs=2, metavar=("LON","LAT"), help="Fix the test origin instead of picking the screen center")
    parser.add_argument("--initial-speed", type=float, default=0, help="Simulated initial velocity toward goal (m/s)")
    parser.add_argument("--stress", action="store_true", help="Prefer flanked or obstructed routes among valid goals")
    guards = parser.add_mutually_exclusive_group()
    choices = ["contact","vision","slide","detour","off"]
    guards.add_argument("--guard", choices=choices, default="contact")
    guards.add_argument("--guards", choices=choices, nargs="+", help="One guard per flight in --order")
    parser.add_argument("--panorama-sse", type=float, default=256,
                        help="Panorama tile screen-space error in pixels (4–1024)")
    parser.add_argument("--retain-requests", action=argparse.BooleanOptionalAction, default=True,
                        help="Retain outstanding tiles for a full six-face sweep")
    parser.add_argument("--visible", action="store_true", help="Use a desktop Chrome window and ANGLE OpenGL")
    parser.add_argument("--observe", type=int, default=0, metavar="SECONDS",
                        help="Record panorama, tile status and browser snapshots before testing")
    parser.add_argument("--audit-only", action="store_true", help="Capture the static audit without starting a flight")
    parser.add_argument("--audit-depth", action="store_true", help="Compare idle DA360 polar bins to horizontal scene rays")
    parser.add_argument("--absolute", action="store_true", help="Enter ellipsoid height instead of relative height")
    parser.add_argument("--height", type=float, default=30)
    parser.add_argument("--schedule", help="One digit per flight: 0 baseline, 1 overlay filtering, 2 scheduled render, 3 both")
    options = parser.parse_args()
    if not 4 <= options.panorama_sse <= 1024:
        parser.error("Panorama SSE must be in [4, 1024]")
    if options.observe < 0:
        parser.error('Observation time must be nonnegative')
    options.audit_depth |= options.audit_only
    if options.origin and not (-180 <= options.origin[0] <= 180 and -90 <= options.origin[1] <= 90):
        parser.error("Invalid longitude or latitude")
    if options.warmup_timeout <= 0:
        parser.error("Warm-up timeout must be positive")
    if not 0 <= options.initial_speed <= 15 or not math.isfinite(options.height):
        parser.error("Use a finite height and an initial speed in [0,15]")
    if any(not math.isfinite(math.hypot(*g)) or math.hypot(*g) < 1 for g in [options.goal,*options.alternate]):
        parser.error("Use a finite goal at least one meter away")
    if options.guards and len(options.guards) != len(options.order):
        parser.error("Specify one guard per flight")
    if options.schedule is not None and (len(options.schedule) != len(options.order) or set(options.schedule) - set("0123")):
        parser.error("Specify one scheduling digit per flight")
    if options.overlap is not None and (len(options.overlap) != len(options.order)
                                        or set(options.overlap) - set("01234")):
        parser.error("Specify one overlap digit (0, 1, 2, 3 or 4) per flight")
    if not options.order or set(options.order) - set("ABCDE"):
        parser.error("Use A through E")
    options.output.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as api:
        browser = api.chromium.launch_persistent_context(
            str(options.profile.resolve()), executable_path=options.chrome, headless=not options.visible, chromium_sandbox=True,
            viewport={"width": 1360, "height": 768},
            args=["--disable-dev-shm-usage", "--use-gl=angle", "--use-angle=gl"] if options.visible else
                 ["--disable-dev-shm-usage", "--enable-features=Vulkan", "--use-angle=vulkan",
                  "--enable-unsafe-swiftshader"])
        page = browser.pages[0]
        failures = Counter()

        def record_failure(request):
            # Never record URLs, headers or response bodies containing credentials.
            code = (request.failure or "").split(" ", 1)[0]
            failures[code if code.startswith("net::ERR_") and code[9:].replace("_", "").isalnum() else "unknown"] += 1

        def record_response(response):
            if response.status >= 400:
                failures[f"HTTP {response.status}"] += 1

        page.on("requestfailed", record_failure)
        page.on("response", record_response)
        try:
            run(page, options)
        finally:
            (options.output / "network-errors.json").write_text(json.dumps(failures, indent=2))
            browser.close()
