import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

globalThis.fetch = async url => new Response(await readFile(url));

globalThis.window = new EventTarget();
window.location = { search: '', hostname: '127.0.0.1' };
const panel = { classList: {
    visible: false,
    contains() { return this.visible; },
    toggle() { this.visible = !this.visible; },
    remove() { this.visible = false; },
} };
const controls = new Map([
    ['settings-panel', panel],
    ['clean-mode-toggle', { checked: true }],
    ['panorama-toggle', { checked: true }],
]);
globalThis.document = { getElementById: id => controls.get(id) };
const { Controller } = await import('../src/controller.js');
const controller = Object.create(Controller.prototype);
controller._keysDown = new Set();
controller._setupKeyboard();
function press(code, repeat = false) {
    window.dispatchEvent(Object.assign(new Event('keydown'), { code, repeat }));
}
press('ArrowUp');
assert.ok(controller._keysDown.has('ArrowUp'));
press('Tab');
assert.ok(controller.isSettingsOpen());
for (const key of ['Space', 'KeyR', 'ArrowUp', 'KeyG']) press(key);
assert.equal(controller._keysDown.size, 0);
press('Tab', true);
assert.ok(controller.isSettingsOpen());
press('Escape');
press('ArrowUp', true);
assert.equal(controller._keysDown.size, 0);
press('KeyR');
assert.ok(controller._keysDown.has('KeyR'));
window.dispatchEvent(Object.assign(new Event('keyup'), {code:'KeyR'}));
assert.equal(controller.consumeResetPress(), true);
assert.equal(controller.consumeResetPress(), false);
press('KeyR');
window.dispatchEvent(new Event('blur'));
assert.equal(controller.consumeResetPress(), false);
press('KeyR');
press('Tab');
assert.equal(controller.consumeResetPress(), false);
press('Escape');

const { PanoramaSensor } = await import('../src/panorama-sensor.js');
const sensor = Object.create(PanoramaSensor.prototype);
let visible, captures = 0;
Object.assign(sensor, {
    active: true, panel: { classList: { toggle(_, value) { visible = value; } } },
    rgbCanvas: {}, lastCaptureStartTime: 0,
    _shouldRequestDepth: () => false,
    _capture() { captures++; },
});
sensor.update({}, {}, 5000);
assert.equal(visible, false);
assert.equal(captures, 1);
controls.get('panorama-toggle').checked = false;
sensor.update({}, {}, 6000);
assert.equal(captures, 1);
sensor._yopoGoal = { x: 10, y: 30, z: 0 };
sensor.update({}, {}, 7000);
assert.equal(captures, 2);
assert.equal(visible, false);
sensor.active = false;
sensor.update({}, {}, 8000);
assert.equal(captures, 2);

// Only the single-slot live planning path batches all six faces.
sensor.active = true;
sensor._captureProfile = 'flight';
sensor._depthGate = true;
sensor.update({}, {}, 9000);
assert.equal(captures, 2);
assert.equal(sensor.getCaptureOptions().facesPerSlice, 6);
assert.notEqual(sensor.getCaptureOptions({ preload: true }).facesPerSlice, 6);
sensor._depthGate = false;
sensor.update({}, {}, 10000);
assert.equal(captures, 3);

sensor._depthGate = true;
sensor._rgbFrameId = 10;
sensor._activeDepthRequest = {mode:'planning', fetchStarted:true, frameId:10, fetchStartedAtMs:11000};
sensor.update({}, {}, 11070);
assert.equal(captures, 3);
sensor._planningOverlap = true;
sensor.update({}, {}, 11020);
assert.equal(captures, 3);
sensor.update({}, {}, 11070);
assert.equal(captures, 4);
sensor._rgbFrameId++;
sensor.update({}, {}, 11160);
assert.equal(captures, 4);

sensor._planningOverlap = 2;
sensor._overlapDelayMs = 105;
sensor._activeDepthRequest.frameId = sensor._rgbFrameId;
sensor.update({}, {}, 11100);
assert.equal(captures, 4);
sensor.update({}, {}, 11110);
assert.equal(captures, 5);
sensor._rgbFrameId++;
sensor.update({}, {}, 11200);
assert.equal(captures, 5, 'adaptive overlap must not queue a second frame');

sensor._planningOverlap = 3;
sensor._yopoGeneration = 1;
sensor._depthGate = false;
sensor._activeDepthRequest = null;
const released = {
    mode:'planning', frameId:sensor._rgbFrameId, generation:sensor._yopoGeneration,
    planningEpoch:sensor._planningEpoch, goalId:sensor._goalId,
};
const slots = [];
sensor.onPlanningSlot = t => slots.push(t);
sensor._requestNextCapture(released, 1);
await Promise.resolve();
sensor._requestNextCapture(released, 2);
sensor._depthGate = true;
await Promise.resolve();
sensor._depthGate = false;
sensor._requestNextCapture(released, 3);
sensor._yopoGeneration++;
await Promise.resolve();
assert.deepEqual(slots, [1]);

const { demoPerformance } = await import('../src/demo-performance.js?v=20260814-adaptive-a1');
sensor._planningOverlap = 4;
const current = { ...released, generation: sensor._yopoGeneration,
    frameContext: { captureTimings: { total: 50 } } };
demoPerformance.recordFrame(100);
const fits = demoPerformance.canFitPlanningCapture.bind(demoPerformance);
demoPerformance.canFitPlanningCapture = ms => fits(ms, 110);
sensor._requestNextCapture(current, 4);
await Promise.resolve();
assert.deepEqual(slots, [1], 'a costly capture must wait for a normal update');
current.frameContext.captureTimings.total = 8;
sensor._requestNextCapture(current, 5);
await Promise.resolve();
assert.deepEqual(slots, [1, 5], 'use a free slot when the display budget permits');
