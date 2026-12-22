import assert from 'node:assert/strict';
import { NavigationGuard, scanClearance, stoppingSpeed } from '../src/navigation-guard.js';

const state = {x:0,y:43,z:0,vx:0,vz:0,collisionRadius:0.6};
const goal = {x:0,z:105};
const frame = {capturedAt:0,capturePosition:{x:0,z:0},captureYawDeg:0,
    scan:{depthMode:'da360-metric',metric:true,angleStartDeg:-180,angleStepDeg:90,values:[12,6,8,4]}};
assert.equal(scanClearance(frame,state,goal,250),12);
assert.equal(scanClearance({...frame,scan:{...frame.scan,depthMode:'cesium-truth'}},state,goal,1),null);
assert.equal(scanClearance(frame,state,goal,251),null);
assert.equal(scanClearance(frame,{...state,z:3},goal,50),9);
assert.equal(scanClearance(frame,{...state,vx:3},goal,50),4);
assert.equal(scanClearance({...frame,captureYawDeg:90},state,goal,5),6);
assert.equal(scanClearance({...frame,scan:{...frame.scan,metric:false}},state,goal,1),null);
assert.equal(stoppingSpeed(0,1),0);
assert.ok(Math.abs(stoppingSpeed(1.2+0.35*6+3,1.2)-6)<1e-9);
const guard = new NavigationGuard('vision');
guard.update(frame,state,goal,50);
const limit = guard.limit;
guard.update(null,state,goal,300);
assert.ok(Math.abs(guard.limit - 0.8 * limit) < 1e-9);
assert.equal(guard.clearance, null);
guard.update(null,state,goal,375);
assert.equal(guard.limit,limit/2);
guard.update(null,state,goal,500);
assert.equal(guard.limit,0);
guard.update(null,state,goal,501);
assert.equal(guard.limit,0);
const a = guard.constrain({x:0,y:3,z:4},{...state,vz:5});
assert.equal(a.y,3);
assert.ok(a.z<0);
const event = (sequence,simTimeS,x)=>({sequence,simTimeS,position:{x,y:43,z:12}});
assert.equal(guard.contact(event(1,0,0)),false);
assert.equal(guard.contact(event(1,1,0)),false);
assert.equal(guard.contact(event(2,8,0)),false);
assert.equal(guard.contact(event(3,10,10)),false);
assert.equal(guard.contact(event(4,12,11)),true);

const stalled = { ...state, _terminalPhase: 'approach' };
assert.equal(guard.blocked(stalled,goal,1000),false);
assert.equal(guard.blocked(stalled,goal,4999),false);
assert.equal(guard.blocked(stalled,goal,5000),true);
assert.equal(guard.blocked({...stalled,z:1},goal,5001),false);
assert.equal(guard.blocked({...stalled,z:102},goal,9999),false);
assert.equal(guard.blocked({...stalled,_terminalPhase:'settling'},goal,15000),false);

const monitor = new NavigationGuard('contact');
monitor.update({...frame, frameId: 17},state,goal,150);
assert.equal(monitor.observation.forwardM,12);
assert.equal(monitor.observation.ageMs,150);
assert.equal(monitor.observation.frameId,17);
assert.equal(monitor.limit,null);
const command = {x:1,y:2,z:3};
assert.equal(monitor.constrain(command,state),command);
monitor.update(frame,state,goal,251);
assert.equal(monitor.observation.forwardM,null);
assert.equal(monitor.observation.estimatedLimitMps,null);
guard.update({...frame,capturedAt:600},state,goal,650);
assert.ok(guard.limit > 0 && guard.limit <= 0.4);
const close = {...frame,scan:{...frame.scan,values:[2.2,6,8,4]}};
const approach = new NavigationGuard('vision');
approach.update(close,state,goal,100);
assert.equal(approach.limit,0);
approach.update(frame,{...state,vz:-1},goal,150);
assert.ok(approach.limit <= 0.2, 'one reversed sample cannot release braking');
approach.update(close,state,goal,200);
assert.equal(approach.limit,0);

// 5 Hz perception with 160 ms latency crosses the fade window every cycle.
// A fresh measurement must remove the temporary age penalty exactly once.
const cruising = new NavigationGuard('vision');
for (let t = 0; t <= 2000; t += 200) {
    const current = {...frame, capturedAt:t};
    cruising.update(current,state,goal,t+160);
    assert.equal(cruising.limit,cruising.observation.estimatedLimitMps);
    cruising.update(current,state,goal,t+350);
    assert.ok(cruising.limit < 0.7*stoppingSpeed(12,3.9));
}


const slide = new NavigationGuard('slide');
slide.update(close,state,goal,100);
assert.equal(slide.constrain({x:4,y:2,z:6},state).x,0);
slide.update({...close,scan:{...close.scan,values:[2.2,6,8,6]}},state,goal,125);
const lateral = slide.constrain({x:4,y:2,z:6},state);
assert.equal(Math.abs(lateral.z),0);
assert.equal(lateral.y,2);
assert.ok(Math.abs(lateral.x*0.22-0.6)<1e-9);
slide.update({...close,scan:{...close.scan,values:[2.2,6,8,null]}},state,goal,150);
assert.equal(slide.constrain({x:4,y:2,z:6},state).x,0);
slide.update(null,state,goal,200);
assert.equal(slide.constrain({x:4,y:2,z:6},state).x,0);
slide.update(close,{...state,vx:2},goal,225);
assert.equal(slide.clearance,4);
assert.equal(slide.goalClearance,2.2);
assert.equal(slide.slide,null);

const detour = new NavigationGuard('detour');
const routeGoal = {x:0,y:43,z:105};
const front = {...frame,frameId:1,scan:{...frame.scan,angleStepDeg:5,
    values:Array.from({length:72},(_,i)=>i<6 || i>66 ? 7 : 18)}};
detour.update(front,stalled,routeGoal,100);
assert.ok(detour.localGoal.x > 0 && detour.localGoal.z > 0);
assert.equal(detour.localGoal.y,43);
assert.ok(detour.limit <= 3);
assert.equal(routeGoal.z,105);
const selected = detour.localGoal;
assert.equal(detour.blocked(stalled,routeGoal,0),false);
assert.equal(detour.blocked({...stalled,x:1,z:1},routeGoal,4500),false);
assert.equal(detour.blocked({...stalled,x:-1,z:2},routeGoal,5000),false);
assert.equal(detour.blocked({...stalled,x:-1,z:2},routeGoal,9500),true);
detour.update({...front,frameId:2},stalled,routeGoal,150);
assert.equal(detour.localGoal,selected);
detour.update(front,{...stalled,z:98},routeGoal,170);
assert.equal(detour.localGoal,null);
const noData = new NavigationGuard('detour');
noData.update({...front,scan:{...front.scan,values:[6,null,null]}},stalled,routeGoal,100);
assert.equal(noData.localGoal,null);
console.log('Navigation guard checks passed');
