import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
globalThis.pc = createRequire(import.meta.url)('../asset/vendor/playcanvas.min.js');
globalThis.document = { getElementById: () => null };
const { Drone } = await import('../src/drone.js');
const { TilesCollisionProvider } = await import('../src/tiles-collision.js');
const dt = 0.005;
const input = { armed: true };
function approach(x, v) {
    const d = new Drone();
    d.flightMode = 'so3';
    d.update(dt, input, null);
    d.vx = v;
    d.setIdealGoal({ x, y: 2, z: 0 });
    assert.ok(d.setYopoTrajectory([v * 1.9, v, 0, 2, 0, 0, 0, 0, 0], 1.9));
    return d;
}

for (const v of [0, 1, 4, 8, 12, 15, 16]) {
    const x = Math.max(5, v ** 2 / 12 + 0.3 * v + 2) - 0.01;
    const d = approach(x, v);
    let settled = 0;
    for (let i = 0; i < 1200 && d._idealGoal; ++i) {
        d.update(dt, input, null);
        const speed = Math.hypot(d.vx, d.vy, d.vz);
        const distance = Math.hypot(d.x - x, d.y - 2, d.z);
        settled = speed <= 0.15 && distance <= 0.3 ? settled + dt : 0;
        assert.ok(d.vx > -0.5 && d.x <= x + 0.25, 'limited straight-line reversal');
    }
    assert.equal(d._terminalPhase, 'arrived');
    assert.ok(settled >= 0.5);
    assert.ok(Math.abs(d._so3Hold.x - x) <= 0.30);
    assert.equal(d.getControlDiagnostics().goalBehavior, 'hold');
}

// Simulate a small stop error on either side of the goal at handoff.
for (const offset of [-0.29, 0.29, 0.31]) {
    const d = approach(0, 0);
    d.update(dt, input, null);
    d.x = offset;
    d.update(dt, input, null);
    if (offset > 0.30) {
        assert.equal(d._so3Hold.x, 0);
        assert.equal(d._goalReached, false);
        continue;
    }
    assert.equal(d._so3Hold.x, offset);
    for (let i = 0; i < 200; ++i) d.update(dt, input, null);
    assert.equal(d._terminalPhase, 'arrived');
    assert.equal(d._so3Hold.x, offset);
    assert.ok(Math.abs(d.x - offset) < 0.001);
}

// Leaving the tolerance during dwell must release the stop anchor.
{
    const drift = approach(0, 0);
    for (let i = 0; i < 40; ++i) drift.update(dt, input, null);
    assert.ok(drift._terminalSettledTimeS > 0);
    drift.z = 0.31;
    drift.update(dt, input, null);
    assert.equal(drift._terminalPhase, 'approach');
    assert.equal(drift._terminalSettledTimeS, 0);
    assert.equal(drift._goalReached, false);
    assert.ok(drift.consumeReplanRequest());
}

for (const result of ['hit', 'unknown', 'clear']) {
    const d = approach(5, 4);
    d.navigationGuard = {mode: 'vision', goalClearance: {hit: 0.2, unknown: null, clear: 10}[result],
        constrain: command => command};
    const provider = new TilesCollisionProvider({
        ready: true,
        pickLocalRay() { assert.fail('Controller must never query scene geometry'); },
    });
    d.update(dt, input, provider, true);
    assert.equal(d._trajectory.active, result !== 'clear');
    if (result === 'clear') {
        assert.equal(d._terminalPhase, 'terminal-decelerating');
        assert.equal(d.getYopoTrajectoryIntakeDisposition().outcome, 'ignored');
        d.setIdealGoal({ x: -30, y: 2, z: 0 });
        assert.equal(d._terminalCandidate, null);
        assert.equal(d.getYopoTrajectoryIntakeDisposition().outcome, 'accept');
    }
}

const d = approach(0, 0);
for (let i = 0; i < 60; ++i) d.update(dt, input, null);
assert.equal(d._terminalPhase, 'settling');
d.vx = 0.6;
d.update(dt, input, null);
assert.equal(d._terminalSettledTimeS, 0);
d.isColliding = true;
d.update(dt, input, null);
assert.equal(d._terminalPhase, 'approach');
assert.ok(d.consumeReplanRequest());
console.log('Waypoint behavior tests passed');
