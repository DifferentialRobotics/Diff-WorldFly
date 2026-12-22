// Simulation-only cruise guard. Uses the numerical polar scan, never scene
// geometry or preview colours. Distances in metres, wall-clock times in ms.
import { bodyAzimuthToWorld } from './depth-topdown.js';

export function stoppingSpeed(clearance, margin, decel = 6, lag = 0.35) {
    // d = margin + lag*v + v²/(2*a)
    return Math.sqrt((decel * lag) ** 2 + 2 * decel * Math.max(0, clearance - margin)) - decel * lag;
}

export function scanClearance(frame, state, goal, now) {
    if (!frame?.scan?.metric || frame.scan.depthMode !== 'da360-metric' || !frame.capturePosition || !Number.isFinite(frame.captureYawDeg)
        || !Number.isFinite(frame.capturedAt) || now < frame.capturedAt || now-frame.capturedAt > 250) return null;
    const moving = Math.hypot(state.vx, state.vz) > 0.8;
    let x = moving ? state.vx : goal.x-state.x;
    let z = moving ? state.vz : goal.z-state.z;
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
        this.mode = mode;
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

    update(frame, state, goal, now) {
        // Keep evidence independent of the active controller. A missing return
        // in the horizontal scan is unknown, never a guarantee of free space.
        const clearance = scanClearance(frame, state, goal, now);
        const age = now - frame?.capturedAt;
        const margin = state.collisionRadius + 0.6;
        this.observation = {
            frameId: frame?.frameId ?? null,
            ageMs: Number.isFinite(age) ? Math.round(age) : null,
            forwardM: clearance,
            estimatedLimitMps: clearance === null ? null : stoppingSpeed(clearance, margin),
        };
        if (this.mode !== 'vision') return;
        if (clearance !== null) {
            this.lastSample = frame.capturedAt;
            this.clearance = clearance;
            this.limit = this.observation.estimatedLimitMps;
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
        const speed = Math.hypot(x,z);
        if (speed <= this.limit) return command;
        const scale = this.limit/speed;
        return {x:(x*scale-state.vx)/horizon, y:command.y, z:(z*scale-state.vz)/horizon};
    }
}
