import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { TRACKERS, useReference } from '../src/tracking-controller.js';
import { normalizePlanningState, PerceptionFrame } from '../src/perception-frame.js';
globalThis.pc = createRequire(import.meta.url)('../asset/vendor/playcanvas.min.js');
globalThis.document = { getElementById: () => null };
const { Drone } = await import('../src/drone.js');
for (const mode of [undefined, null, 'unknown']) assert.equal(new Drone(mode).trackingMode, 'D');
assert.equal(new Drone('A').trackingMode, 'A');
for (const mode of TRACKERS) {
    const d = new Drone(mode);
    d.flightMode = 'so3';
    d.update(0.005, { armed:true }, null);
    d.setIdealGoal({ x:100, y:2, z:0 });
    const plan = [12, 8, 0, 2, 0, 0, 0, 0, 0];
    assert.ok(d.setYopoTrajectory(plan, 1.9));
    for (let i=0; i<30; ++i) d.update(0.005, {armed:true}, null);
    const old = d._trajectory.referenceAt(d._trajectory.time);
    d.x = old.x+0.15;
    d.vx = old.vx+0.3;
    const planning = normalizePlanningState(d.getYopoPlanningState());
    const frame = new PerceptionFrame({
        frameId:1, capturedAt:0, rgb:{}, ...planning,
        transform:{position:planning.actualState.position,rotation:{x:0,y:0,z:0}},
    });
    const obs = frame.planningObservation(d._idealGoal);
    const fromRef = ['C','D','E'].includes(mode);
    assert.equal(obs.velocity.x, fromRef ? old.vx : d.vx);
    assert.equal(obs.actualPosition.x,d.x);
    assert.ok(d.setYopoTrajectory(plan,1.9));
    const start = d._trajectory.referenceAt(0);
    assert.equal(start.x,fromRef ? old.x : d.x);
    assert.equal(start.vx,fromRef ? old.vx : d.vx);
    assert.equal(start.ax,old.ax);
    d.x += 1;
    assert.equal(useReference(mode,d,start),mode==='C'||mode==='E');
    assert.ok(d.setYopoTrajectory(plan,1.9));
    if (mode==='D') assert.equal(d._trajectory.context.fromRef,false);
    for (let i=0; i<100; ++i) d.update(0.005,{armed:true},null);
    assert.ok(Number.isFinite(d.x) && d.x>0);
    assert.equal(d.getControlDiagnostics().trackingMode,mode);
    if (mode === 'D' || mode === 'E') {
        const prev = d._lastCruise;
        d.vz += 2.5;
        d.update(0.005,{armed:true},null);
        const diff = ['x','y','z'].map(k => d._lastCruise[k] - prev[k]);
        assert.ok(Math.hypot(...diff) <= (mode === 'D' ? 75 : 120)*0.005 + 1e-9);
    }
    if (mode === 'D' || mode === 'E') {
        // A tighter visual speed cap must take precedence over cruise smoothing.
        d.navigationGuard = { constrain: () => ({ x:-10, y:0, z:0 }) };
        d.update(0.005,{armed:true},null);
        assert.equal(d.getControlDiagnostics().limitedAcceleration.x, -10);
        assert.equal(d._lastCruise.x, -10);
    }
    d.cancelWaypoint();
    assert.equal(d._lastCruise, null);
    assert.equal(d._trajectory.active,false);
}
console.log('Cruise tracking tests passed');
