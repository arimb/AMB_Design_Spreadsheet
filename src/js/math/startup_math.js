// Start-up simulation of a motor-driven mechanism (shared by the Mechanism Calculator, kept free of jQuery so it can be tested).
// p: {wf rad/s, Ts Nm, If A, Is A (motor specs at 12 V, already scaled by motor count; Ts by efficiency),
//     voltage V, currentLimit A total, radius m, mass kg, load N,
//     target {type: "pos"|"vel", value rad | rad/s}, stopType "Full Speed"|"Stopped", dt s, tmax s}
function simulateMechanism(p, ratio) {
    const t = [0], x = [0], v = [0], a = [], current = [], limited = [];
    const { wf, Ts, Is, dt, tmax, currentLimit: ilim } = p;
    const MoI = p.mass * p.radius ** 2;
    const load = p.load * p.radius;  // Nm

    const kT = Ts / (Is - p.If);  // Nm/A
    const kB = 12 / wf;           // V/(rad/s), motor specs are at 12 V
    const R = 12 / (Is - p.If);   // Ohm
    const If = p.If * p.voltage / 12;  // free current scales with voltage, like the steady-state math

    const targetPos = p.target.type === "pos" ? p.target.value : Infinity;
    const targetVel = p.target.type === "vel" ? p.target.value : Infinity;
    let V = p.voltage;
    // output speed where motor torque balances the load; an overhauling (negative) load runs past free speed
    const topSpeed = Math.max(p.voltage, p.voltage - load * R / (kT * ratio)) / (kB * ratio);

    // Can't move the load (or no inertia to integrate): report as never reaching the target
    // most torque: stall at this voltage, or the current limit if lower (torque comes from current above If)
    if (!(MoI > 0) || !(dt > 0) || kT * Math.min(p.voltage / R, ilim - If) * ratio <= load) {
        return { t: [0, tmax], x: [0, 0], v: [0, 0], a: [0, 0], current: [0, 0], limited: [false, false], reached: false };
    }

    function deriv(vLocal) {
        let i = (V - vLocal * ratio * kB) / R + If;
        i = Math.min(Math.abs(i), ilim) * Math.sign(i);
        const T = kT * (i - If) * ratio;
        return [vLocal, (T - load) / MoI, i];
    }

    // How fast the speed settles. RK4 blows up once a step is about 2.8 of these (light mechanism at a big ratio), so
    // for long steps use the exact solution: an exponential approach to the settled speed, no faster than the current limit allows.
    const tau = MoI * R / (kT * kB * ratio ** 2);
    const settled = () => (V - load * R / (kT * ratio)) / (kB * ratio);
    const mostA = (kT * (ilim - If) * ratio - load) / MoI, leastA = (-kT * (ilim + If) * ratio - load) / MoI;
    function exactStep(v0) {
        const vEnd = settled() + (v0 - settled()) * Math.exp(-dt / tau);
        return Math.min(v0 + mostA * dt, Math.max(v0 + leastA * dt, vEnd));
    }

    let reached = false;
    while (t[t.length - 1] <= tmax) {
        const x0 = x[x.length - 1];
        const v0 = v[v.length - 1];

        if (p.stopType === "Stopped") {
            const stopDist = targetPos - v0 ** 2 / (2 * ((kT * (ilim + If) * ratio + load) / MoI));
            if (x0 >= stopDist)
                V = -p.voltage;
            if (v0 < 0) { reached = true; break; }
        } else if (x0 > targetPos || v0 > targetVel) {
            reached = true;
            break;
        }

        // RK4 integration for [x, v]
        const k1 = deriv(v0);
        const k2 = deriv(v0 + 0.5 * dt * k1[1]);
        const k3 = deriv(v0 + 0.5 * dt * k2[1]);
        const k4 = deriv(v0 + dt * k3[1]);

        // acceleration and current reported at start of step (k1)
        const exact = dt > 2 * tau;
        const vNext = exact ? exactStep(v0) : v0 + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
        // Faster than the top speed means the step blew up
        if (!(Math.abs(vNext) <= 1.01 * topSpeed))
            break;
        a.push(k1[1]);
        current.push(k1[2]);
        limited.push(Math.abs(k1[2]) === ilim);
        x.push(exact ? x0 + dt * (v0 + vNext) / 2 : x0 + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]));
        v.push(vNext);
        t.push(t[t.length - 1] + dt);
    }

    a.unshift(a[0]);
    current.unshift(current[0]);
    limited.unshift(limited[0]);
    return { t, x, v, a, current, limited, reached };
}

// Seconds to reach the target, or Infinity. Reaching it within 3 steps is treated as numerical
// instability (as the old ratio graph did).
function timeToTarget(result, p) {
    const time = result.t[result.t.length - 1];
    return result.reached && time > 3 * p.dt ? time : Infinity;
}

if (typeof window !== "undefined") {
    window.StartupMath = { simulateMechanism, timeToTarget };
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { simulateMechanism, timeToTarget };
}
