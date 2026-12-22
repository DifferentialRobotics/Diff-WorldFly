// node scripts/benchmark-tracking.mjs > tracking.json
// Common analytic targets prevent resetting the reference from masking drift.
import { createRequire } from 'node:module';
import { TRACKERS } from '../src/tracking-controller.js';
globalThis.pc = createRequire(import.meta.url)('../asset/vendor/playcanvas.min.js');
globalThis.document = { getElementById: () => null };
const { Drone } = await import('../src/drone.js');

// Set CRUISE_RATE for D/E parameter sweeps only (m/s³).
const rate = process.env.CRUISE_RATE === undefined ? null : Number(process.env.CRUISE_RATE);
if (rate !== null && (!Number.isFinite(rate) || rate <= 0)) throw new Error('Expected a positive CRUISE_RATE');
// Stress the splice at less regular rates, with a missed update and a
// lateral impulse in the opposite direction from the tuning set.
const stress = process.argv.includes('--stress');
const dt = 0.005, duration = 1.9;
function target(t, v, bend) {
    const w = stress ? 1.05 : 0.8;
    return {
        x:v*t, vx:v, ax:0,
        y:20+bend*(1-Math.cos(w*t)), vy:bend*w*Math.sin(w*t), ay:bend*w*w*Math.cos(w*t),
        z:6*bend*(1-Math.cos(w*t)), vz:6*bend*w*Math.sin(w*t), az:6*bend*w*w*Math.cos(w*t),
    };
}

function run(mode, speed, hz, path) {
    const bend = Number(path !== 'straight');
    const d = new Drone(mode);
    d.cruiseRateOverride = rate;
    d.flightMode = 'so3';
    const input = {armed:true};
    d.update(dt, input, null);
    d.y = 20;
    d.vx = speed;
    d.setIdealGoal({x:1000, y:20, z:0});
    const times = [];
    let next = 0, resets = 0, rejected = 0, pos = 0, vel = 0, jerk = 0, prev;
    const steps = 2400;
    for (let i=0; i<steps; ++i) {
        if (path === 'gust' && i === 800) d.vz += stress ? -3 : 2.5;
        if (i >= next) {
            const r = target(i*dt + duration, speed, bend);
            if (!d.setYopoTrajectory([r.x,r.vx,r.ax,r.y,r.vy,r.ay,r.z,r.vz,r.az],duration)) rejected++;
            else if (i && !d._trajectory.context.fromRef) resets++;
            const jitter = stress ? 1 + 0.28*Math.sin(i*0.071) : 1;
            next += jitter/(dt*hz);
            if (stress && i < 800 && next >= 800) next += 1/(dt*hz);
        }
        const started = performance.now();
        d.update(dt, input, null);
        times.push(performance.now()-started);
        const goal = target((i+1)*dt, speed, bend);
        const a = d._measuredAcceleration;
        for (const k of ['x','y','z']) {
            pos += (d[k]-goal[k])**2;
            vel += (d['v'+k]-goal['v'+k])**2;
            if (prev) jerk += ((a[k]-prev[k])/dt)**2;
        }
        prev = a;
    }
    times.sort((a,b)=>a-b);
    return {mode,speed,hz,path,stress,rejected,resets,rateOverride:rate,
        positionRmse:Math.sqrt(pos/steps),velocityRmse:Math.sqrt(vel/steps),
        jerkRms:Math.sqrt(jerk/(steps-1)),stepP95Ms:times[Math.ceil(0.95*steps)-1]};
}
const rows = [];
for (const mode of TRACKERS) run(mode,10,6,'straight'); // JIT warm-up
for (const speed of (stress ? [4,9,13] : [5,10,15])) for (const hz of (stress ? [5,8,10] : [6,15]))
    for (const path of ['straight','turn','gust']) for (const mode of TRACKERS)
        rows.push(run(mode,speed,hz,path));
console.log(JSON.stringify(rows,null,2));
