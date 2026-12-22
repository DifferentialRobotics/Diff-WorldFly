/** A cached static no-hit must never suppress per-physics-step swept collision. */
import { TilesCollisionProvider } from '../src/tiles-collision.js';

let passed = 0;
let failed = 0;
function assert(condition, message) {
    if (condition) { passed++; return; }
    failed++;
    console.error(`FAIL: ${message}`);
}

let sweptProbeCount = 0;
const world = {
    ready: true,
    sampleHeightAtLocal: () => NaN,
    pickLocalRay(origin, direction) {
        if (origin.x < -0.9 && direction.x > 0.9) {
            sweptProbeCount++;
            return { distance: 0.5, position: { x: origin.x + 0.5, y: origin.y, z: origin.z } };
        }
        return null;
    },
};

const provider = new TilesCollisionProvider(world, { queryIntervalMs: 1000 });
const first = provider.queryCollisionResponse(0, 0, 0, 0.6, {});
assert(first === null, 'first static query establishes a no-hit cache');
assert(provider._lastNoHit !== null, 'no-hit cache was populated');

const second = provider.queryCollisionResponse(0.1, 0, 0, 0.6, {
    previous: { x: -1, y: 0, z: 0 },
    velocity: { x: 10, y: 0, z: 0 },
});
assert(sweptProbeCount === 5, 'all swept-sphere probes still run while static cache is reusable');
assert(second?.source === 'swept-center', 'wall crossing is returned as a swept collision');

let heightQueries = 0;
const rolling = new TilesCollisionProvider({
    ready: true,
    sampleHeightAtLocal() { heightQueries++; return NaN; },
    pickLocalRay() { return null; },
}, { queryIntervalMs: 1000 });
rolling.queryCollisionResponse(0, 0, 0, 0.3);
const origin = rolling._lastNoHit;
rolling.queryCollisionResponse(0.3, 0, 0, 0.3);
assert(rolling._lastNoHit === origin, 'reuse does not move the cache origin or renew its timestamp');
rolling.queryCollisionResponse(0.6, 0, 0, 0.3);
assert(heightQueries === 2, 'cumulative displacement triggers a fresh static check');
rolling._lastNoHit.time -= 5000;
rolling.queryCollisionResponse(0.6, 0, 0, 0.3);
assert(heightQueries === 3, 'stationary cache also expires');

// Moving across a roof edge must not resolve a facade contact by
// teleporting from street level to the top of the building.
const facade = new TilesCollisionProvider({
    ready: true,
    sampleHeightAtLocal: x => x < 0 ? 0 : 66.9,
    pickLocalRay: () => null,
});
const prev = { x: -0.6, y: 42.76, z: 0 };
facade.queryCollisionResponse(prev.x, prev.y, 0, 0.6);
const edge = facade.queryCollisionResponse(0.5, 42.76, 0, 0.6, {previous: prev});
assert(edge?.source === 'height-edge', 'deep horizontal entry is resolved as an edge');
assert(edge?.normal.x === -1 && edge?.normal.y === 0 && edge?.penetration < 1.2,
    'recovery heads back to the clear side of the facade');
assert(facade.queryCollisionResponse(0.5,42.76,0,0.6)?.source === 'height-edge',
    'secondary solver iteration retains the validated clear position');
const landing = new TilesCollisionProvider({
    ready: true, sampleHeightAtLocal: () => 5, pickLocalRay: () => null,
});
const floor = landing.queryCollisionResponse(1,5.4,0,0.6,{previous:{x:0.9,y:5.7,z:0}});
assert(floor?.source === 'height' && floor.normal.y === 1, 'normal descent still resolves upward');
const deep = landing.queryCollisionResponse(1,3,0,0.6,{previous:{x:1,y:6,z:0}});
assert(deep?.source === 'height', 'vertical penetration still resolves as height');

let crossProbeCount = 0;
const crossWorld = {
    ...world,
    pickLocalRay(origin, direction) {
        crossProbeCount++;
        return { distance: 0.5, position: { x: origin.x + 0.5, y: origin.y, z: origin.z } };
    },
};
const crossProvider = new TilesCollisionProvider(crossWorld, { sweepProbeMode: 'cross' });
crossProvider.queryCollisionResponse(0.1, 0, 0, 0.6, {
    previous: { x: -1, y: 0, z: 0 },
    velocity: { x: 10, y: 0, z: 0 },
});
assert(crossProbeCount >= 3, 'cross sweep probes center and both lateral radius offsets');

console.log(`\nCollision sweep cache: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
