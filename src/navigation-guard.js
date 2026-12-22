// Simulation-only cruise guard. Uses the numerical polar scan, never scene
// geometry or preview colours. Distances in metres, wall-clock times in ms.
import { bodyAzimuthToWorld } from './depth-topdown.js';

export function stoppingSpeed(clearance, margin, decel = 6, lag = 0.35) {
    // d = margin + lag*v + v²/(2*a)
    return Math.sqrt((decel * lag) ** 2 + 2 * decel * Math.max(0, clearance - margin)) - decel * lag;
}

export function scanClearance(frame, state, goal, now, direction = null) {
    if (!frame?.scan?.metric || frame.scan.depthMode !== 'da360-metric' || !frame.capturePosition || !Number.isFinite(frame.captureYawDeg)
        || !Number.isFinite(frame.capturedAt) || now < frame.capturedAt || now-frame.capturedAt > 250) return null;
    const moving = Math.hypot(state.vx, state.vz) > 0.8;
    let x = direction?.x ?? (moving ? state.vx : goal.x-state.x);
    let z = direction?.z ?? (moving ? state.vz : goal.z-state.z);
    const norm = Math.hypot(x,z);
    if (!(norm > 1e-6)) return null;
    x /= norm;
    z /= norm;
    const {scan, capturePosition: p} = frame;
    let nearest = Infinity;
    scan.values.forEach((range,i) => {
        if (!(range > 0 && Number.isFinite(range))) return;
        const u = bodyAzimuthToWorld(scan.angleStartDeg+i*scan.angleStepDeg, frame.captureYawDeg);
        const dx = p.x-state.x + range*u.east;
        const dz = p.z-state.z + range*u.north;
        const forward = dx*x + dz*z;
        const lateral = Math.abs(dx*z-dz*x);
        if (forward > 0 && lateral <= state.collisionRadius + 0.25 + forward*0.04) {
            nearest = Math.min(nearest, forward);
        }
    });
    return Number.isFinite(nearest) ? nearest : null;
}

export class NavigationGuard {
    constructor(mode) {
        this.mode = ['slide','detour'].includes(mode) ? 'vision' : mode;
        this.detour = mode === 'detour';
        this.localGoal = null;
        this.side = 0;
        this.allowSlide = mode === 'slide';
        this.slide = null;
        this.goalClearance = null;
        this.lastContact = null;
        this.lastSample = null;
        this.limit = null;
        this.clearance = null;
    }

    contact(event) {
        if (!event || event.sequence === this.lastContact?.sequence) return false;
        const old = this.lastContact;
        this.lastContact = event;
        if (!old || event.simTimeS - old.simTimeS > 6) return false;
        const a = old.position, b = event.position;
        return Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z) <= 5;
    }

    // A short, fixed visual subgoal changes only YOPO's requested direction.
    // The flight controller always retains the original destination and dwell.
    _selectDetour(frame, state, goal, now, distance) {
        if (distance < 12 || state._terminalPhase !== 'approach') {
            this.localGoal = null;
            return;
        }
        if (this.localGoal && Math.hypot(this.localGoal.x-state.x, this.localGoal.z-state.z) < 2) {
            this.localGoal = null;
        }
        if (this.localGoal || this.goalClearance === null || this.goalClearance > 9
            || this.lastDecision === frame?.frameId) return;
        this.lastDecision = frame.frameId;
        const dx = (goal.x-state.x)/distance, dz = (goal.z-state.z)/distance;
        let best = 0;
        for (const side of (this.side ? [this.side] : [1,-1])) {
            for (const degrees of [45,60,75,90]) {
                const ray = deg => {
                    const a = side*deg*Math.PI/180;
                    return {x:dx*Math.cos(a)+dz*Math.sin(a), z:dz*Math.cos(a)-dx*Math.sin(a)};
                };
                // Require a corridor across three directions, including the
                // edges. Missing returns must not masquerade as open space.
                const range = Math.min(...[-10,0,10].map(offset =>
                    scanClearance(frame,state,goal,now,ray(degrees+offset)) ?? 0));
                const score = Math.min(16,range) - degrees*0.06;
                if (range < 10 || score <= best) continue;
                const dir = ray(degrees);
                this.localGoal = {x:state.x+7*dir.x, y:goal.y, z:state.z+7*dir.z};
                this.side = side;
                best = score;
            }
        }
    }

    update(frame, state, goal, now) {
        // Keep evidence independent of the active controller. A missing return
        // in the horizontal scan is unknown, never a guarantee of free space.
        const clearance = scanClearance(frame, state, goal, now);
        const age = now - frame?.capturedAt;
        // Experimental allowance for depth overestimation near facades.
        // A failed facade run still reported over 3 m just before contact.
        const margin = state.collisionRadius + 3.3;
        this.observation = {
            frameId: frame?.frameId ?? null,
            ageMs: Number.isFinite(age) ? Math.round(age) : null,
            forwardM: clearance,
            estimatedLimitMps: clearance === null ? null : stoppingSpeed(clearance, margin),
        };
        if (this.mode !== 'vision') return;
        const toGoal = {x:goal.x-state.x, z:goal.z-state.z};
        // The velocity heading can differ substantially from the braking target.
        this.goalClearance = scanClearance(frame, state, goal, now, toGoal);
        this.observation.goalM = this.goalClearance;
        this.slide = null;
        // Test only lateral motion already requested by YOPO. Require fresh
        // returns on the chosen side and stop if the forward return is lost.
        const distance = Math.hypot(toGoal.x, toGoal.z);
        if (this.detour) {
            this._selectDetour(frame,state,goal,now,distance);
            this.observation.localGoal = this.localGoal;
        }
        if (this.allowSlide && distance > 5 && Math.hypot(state.vx,state.vz) < 0.8
            && clearance !== null && clearance <= margin) {
            const x = toGoal.z / distance, z = -toGoal.x / distance;
            const positive = scanClearance(frame,state,goal,now,{x,z});
            const negative = scanClearance(frame,state,goal,now,{x:-x,z:-z});
            this.slide = {x,z, positive:positive > margin+1, negative:negative > margin+1};
            this.observation.sideM = [positive,negative];
        }
        // A rebound or sideways drift can turn the measured heading towards
        // open space for one update. Brake immediately, release only gradually.
        const dt = Math.min(0.1, Math.max(0, (now - (this.updatedAt ?? now)) / 1000));
        this.updatedAt = now;
        if (clearance !== null) {
            // Slew the range-based envelope independently of temporary age
            // penalties. Feeding the faded cap back compounds loss at 5 Hz.
            const expired = this.lastSample === null || now - this.lastSample >= 500;
            const base = expired ? 0 : this.lastValidLimit;
            this.lastSample = frame.capturedAt;
            this.clearance = clearance;
            const release = this.limit === null ? Infinity : base + 4 * dt;
            this.limit = Math.min(this.observation.estimatedLimitMps, release, this.localGoal ? 3 : Infinity);
            this.lastValidLimit = this.limit;
        } else if (this.lastSample === null || now < this.lastSample || now-this.lastSample >= 500) {
            this.limit = 0;
            this.clearance = null;
            this.lastSample = null;
        } else if (now - this.lastSample > 250) {
            // Fade the last cap across the existing 250–500 ms dropout window.
            // Always derive it from the last valid sample, independent of FPS.
            this.clearance = null;
            this.limit = this.lastValidLimit * (500 - (now - this.lastSample)) / 250;
        }
    }

    blocked(state, goal, now) {
        // Lateral oscillation can satisfy the motion watchdog without closing
        // the distance to the local target. Bound that failure independently.
        if (this.localGoal && goal && state._terminalPhase === 'approach') {
            const distance = Math.hypot(state.x-this.localGoal.x, state.z-this.localGoal.z);
            if (this.progress?.target !== this.localGoal || distance < this.progress.distance - 0.5) {
                this.progress = {target:this.localGoal, distance, since:now};
            }
            if (now-this.progress.since >= 5000) return true;
        } else {
            this.progress = null;
        }
        if (this.mode !== 'vision' || !goal || state._terminalPhase !== 'approach'
            || Math.hypot(goal.x-state.x,goal.z-state.z) < 5
            || this.limit === null || this.limit > 1 || Math.hypot(state.vx,state.vz) > 0.5) {
            this.stall = null;
            return false;
        }
        if (!this.stall || Math.hypot(state.x-this.stall.x,state.z-this.stall.z) > 0.75) {
            this.stall = {x:state.x,z:state.z,since:now};
        }
        return now-this.stall.since >= 4000;
    }

    constrain(command, state) {
        if (this.limit === null) return command;
        // Project the short-horizon horizontal velocity onto the allowed disk.
        // This retains lateral authority. Do not modify the altitude loop.
        const horizon = 0.22;
        const x = state.vx + command.x*horizon, z = state.vz + command.z*horizon;
        if (this.slide && this.limit === 0) {
            const side = this.slide;
            const lateral = x*side.x + z*side.z;
            if (lateral > 0 ? side.positive : side.negative) {
                const v = Math.max(-0.6, Math.min(0.6, lateral));
                return {x:(v*side.x-state.vx)/horizon, y:command.y, z:(v*side.z-state.vz)/horizon};
            }
        }
        const speed = Math.hypot(x,z);
        if (speed <= this.limit) return command;
        const scale = this.limit/speed;
        return {x:(x*scale-state.vx)/horizon, y:command.y, z:(z*scale-state.vz)/horizon};
    }
}
