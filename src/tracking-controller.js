// Experimental cruise controllers. All use the same attitude servo and thrust limits.
export const TRACKERS = Object.freeze(['A', 'B', 'C', 'D', 'E']);

export function useReference(mode, state, ref) {
    if (!ref || !['C', 'D', 'E'].includes(mode)) return false;
    if (mode !== 'D') return true;
    return Math.hypot(ref.x-state.x, ref.y-state.y, ref.z-state.z) <= 0.5
        && Math.hypot(ref.vx-state.vx, ref.vy-state.vy, ref.vz-state.vz) <= 2;
}

const axes = ['x', 'y', 'z'];

// Reduced-order NMPC: direct shooting with quadratic drag, first-order
// acceleration response and bounded gradient iterations. SO3 still handles
// attitude and thrust. The state at index 9*i is [p(3), v(3), a(3)].
// Minimize 1/2 sum(8 |p-pRef|² + |v-vRef|² + .035 |u-aRef|²).
// aNext = a + gain*(u-a), dv = h*(aNext - drag*|v|*v).
// The horizontal response time, weights and bounds are experimental.
function predictive(state, tracker, drag, gravity) {
    const h = 0.06, n = 10;
    const gain = [h / (0.16+h), 1, h / (0.16+h)];
    const p = [state.x, state.y, state.z], v = [state.vx, state.vy, state.vz];
    const up = state._bodyBasis().up;
    const thrust = state.thrustOutput * gravity / Math.max(1, state.mass);
    const a = [up.x*thrust, up.y*thrust-gravity, up.z*thrust];
    const targets = Array.from({length:n}, (_, i) => tracker.referenceAt(tracker.time+(i+1)*h));
    const u = targets.map(r => axes.map(k => r['a'+k]));
    const rollout = new Float64Array((n+1)*9);
    rollout.set([...p, ...v, ...a]);
    for (let iter=0; iter<8; ++iter) {
        for (let i=0; i<n; ++i) {
            const j = i*9, speed = Math.hypot(rollout[j+3], rollout[j+4], rollout[j+5]);
            for (let k=0; k<3; ++k) {
                const q = j+k, vel = rollout[q+3];
                const acc = rollout[q+6]*(1-gain[k]) + gain[k]*u[i][k];
                const dv = h*(acc-drag*speed*vel);
                rollout[q+9] = rollout[q]+h*(vel+0.5*dv);
                rollout[q+12] = vel+dv;
                rollout[q+15] = acc;
            }
        }
        // Reverse differentiation of the rollout, including d(|v|v)/dv.
        const lp = [0,0,0], lv = [0,0,0], la = [0,0,0];
        for (let i=n-1; i>=0; --i) {
            const j = i*9, r = targets[i], speed = Math.hypot(rollout[j+3],rollout[j+4],rollout[j+5]);
            let dot = 0;
            for (let k=0; k<3; ++k) {
                lp[k] += 8*(rollout[j+9+k]-r[axes[k]]);
                lv[k] += rollout[j+12+k]-r['v'+axes[k]]+0.5*h*lp[k];
                dot += lv[k]*rollout[j+3+k];
            }
            for (let k=0; k<3; ++k) {
                la[k] += h*lv[k];
                const grad = gain[k]*la[k]+0.035*(u[i][k]-r['a'+axes[k]]);
                u[i][k] -= 2.5*grad;
                la[k] *= 1-gain[k];
                lv[k] += 0.5*h*lp[k]-h*drag*(speed*lv[k]+rollout[j+3+k]*dot/Math.max(speed,1e-8));
            }
            const scale = Math.min(1, 16/Math.max(1e-8, Math.hypot(...u[i])));
            for (let k=0; k<3; ++k) u[i][k] *= scale;
            u[i][1] = Math.max(-0.8*gravity, u[i][1]);
        }
    }
    return {x:u[0][0], y:u[0][1], z:u[0][2]};
}

export function cruiseAcceleration(mode, state, tracker, ref, drag, gravity) {
    if (mode === 'A') return {x:ref.ax, y:ref.ay, z:ref.az};
    if (mode === 'E') return predictive(state, tracker, drag, gravity);
    // B/C share identical PD gains. D adds flat-output force feedforward:
    // account for drag, and lead the thrust direction using reference jerk.
    const out = {};
    const speed = Math.hypot(ref.vx, ref.vy, ref.vz);
    for (const k of axes) {
        const vel = 'v'+k;
        out[k] = ref['a'+k] + 4*(ref[k]-state[k]) + 2.8*(ref[vel]-state[vel]);
        if (mode === 'D') out[k] += drag*speed*ref[vel];
    }
    if (mode === 'D') {
        const t = tracker.time, f = [out.x, out.y+gravity, out.z];
        const jerk = axes.map(k => {
            const c = tracker.polynomials[k].A;
            return 6*c[3]+24*c[4]*t+60*c[5]*t*t;
        });
        const proj = jerk.reduce((s,x,i)=>s+x*f[i],0) / Math.max(1e-6, Math.hypot(...f)**2);
        const tangent = jerk.map((x,i)=>x-proj*f[i]);
        const lead = Math.min(0.12, 3/Math.max(1e-6, Math.hypot(...tangent)));
        axes.forEach((k,i)=>{ out[k] += lead*tangent[i]; });
    }
    return out;
}
