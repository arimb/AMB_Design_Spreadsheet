// Drivetrain sprint simulation. SI units throughout; the page converts its inputs (see readSprint in js/ui/drivetrain.js).
// p: { wf (rad/s), Ts (Nm), If, Is (A), all motors together; eff (0-1); n motors; xmax (m), tmax (s), dt (s);
//      Vrest (V), Rtot (ohm); ilim, slim (A per motor) and vramp (V/s), null when blank; m (kg), r (m);
//      cofs, cofk, driven (0-1); stopType, stopMethod (the page's option values) }

// Motor model: V = I·R + ke·w + L·dI/dt, torque = km·(I - If), so free current acts as motor friction.
// R and ke are chosen so 12 V gives the spec stall torque (I = Is at w = 0) and free speed (I = If at w = wf);
// master's R = 12/(Is-If), ke = 12/wf left both low by If/(Is-If) (about 2% for a NEO or CIM).
function motorModel(wf, Ts, If, Is) {
    return { km: Ts / (Is - If), ke: 12 * (1 - If / Is) / wf, R: 12 / Is };
}

// Straight-line sprint at full power, with battery sag, current limit and wheel slip.
// keepSteps false leaves the per-step arrays empty, for callers that only need the totals.
function simulateSprint(p, ratio, keepSteps = true) {
    const { wf, If, eff, dt, tmax, Vrest, m, r } = p;
    const xmax = p.xmax;
    const Rtot = p.Rtot;
    const Imax = p.ilim !== null ? p.ilim * p.n : Infinity;
    const Isupply = p.slim !== null ? p.slim * p.n : Infinity;
    // motor power the battery gives at the supply limit; past its peak power point, more current would only give less
    const Ibattery = Math.min(Isupply, Vrest / (2 * Rtot));
    const Pmax = Isupply < Infinity ? Ibattery * (Vrest - Rtot * Ibattery) : Infinity;
    const dVrate = p.vramp !== null ? p.vramp : 1200;  // V/s

    const mu_s = p.cofs * p.driven;
    const mu_k = p.cofk * p.driven;

    const { km, ke, R } = motorModel(wf, p.Ts, If, p.Is);
    const L = 1e-4;  // [H], approximately
    const Tslip_s = 9.8 * m * mu_s * r;
    const Tslip_k = 9.8 * m * mu_k * r;
    const vmax = wf / ratio * r;
    const stopAtEnd = p.stopType !== "No Stop";
    const stopAfter = p.stopType === "Stop After";  // full power past the distance, then stop
    const method = p.stopMethod;
    const stopped = s => s.v < 0.1;

    // One time step of state s = { x, v, a, V, Vbus, I, Ibatt, slip }. While braking the motors are shorted (Brake),
    // disconnected (Coast, so only the motors' own friction slows the robot) or given full reverse voltage (Reverse).
    function step(s, braking, h = dt) {
        const connected = !(braking && method === "Coast");
        const emf = s.v * ratio / r * ke;
        // the controller gives the motors duty·Vbus and takes duty·I from the battery, so Vbus = Vrest - Rtot·duty·I;
        // solving motor and battery together (not with last step's Vbus) keeps the voltage from flipping each step
        const duty = s.V / Vrest;
        const Ifree = connected ? (duty * Vrest + L / h * s.I - emf) / (R + L / h + Rtot * duty ** 2) : 0;
        let I = Math.min(Math.abs(Ifree), Imax) * Math.sign(Ifree);
        // supply limit: set the motor current where the motors' power I·(I·R + emf) is what the battery gives at the limit.
        // Unlimited, the battery current is duty·I; past the battery's peak power that can exceed the limit with less power.
        const overSupply = I === Ifree ? Math.abs(duty * I) > Isupply : I * (I * R + emf) > Pmax;
        if (connected && !(braking && method !== "Reverse") && overSupply) {
            I = (-emf + Math.sign(I) * Math.sqrt(emf ** 2 + 4 * R * Pmax)) / (2 * R);
            I = Math.min(Math.abs(I), Imax) * Math.sign(I);  // at low speed this current can be above the free one
        }

        // the gearbox loses power whichever way it flows: the wheels get less torque than the motors make,
        // and need more than the motors take when the motors hold them back
        let Tmotor = (I - If) * km;
        const gear = Tmotor * s.v >= 0 ? ratio * eff : ratio / eff;
        let T = Tmotor * gear;

        // slip detection
        if (s.slip && Math.abs(T) < Tslip_k) s.slip = false;
        else if (!s.slip && Math.abs(T) > Tslip_s) s.slip = true;
        if (s.slip) {
            T = Tslip_k * Math.sign(T);
            Tmotor = T / gear;
            I = Tmotor / km + If;
        }

        s.a = T / r / m;
        s.x += s.v * h + 0.5 * s.a * h ** 2;  // from the speed at the start of the step (master used the new one)
        s.v += s.a * h;
        s.I = I;
        // The controller passes the motors only the voltage they use (less than the battery's while current-limited),
        // so the battery supplies the motors' power, not their current. Shorted or disconnected motors draw nothing.
        const Vmotor = Math.max(-s.Vbus, Math.min(s.Vbus, I * R + emf));
        const P = braking && method !== "Reverse" ? 0 : I * Vmotor;
        // battery voltage that delivers P through Rtot: Vbus² - Vrest·Vbus + Rtot·P = 0
        // shortcut: past the battery's peak power (Vrest²/4Rtot) it holds Vbus at Vrest/2 instead of cutting motor current
        const disc = Vrest ** 2 - 4 * Rtot * P;
        if (I === Ifree && P !== 0) {  // nothing limited the current: the battery sags with duty·I
            s.Vbus = Vrest - Rtot * duty * I;
            s.Ibatt = duty * I;
        } else {
            s.Vbus = disc > 0 ? (Vrest + Math.sqrt(disc)) / 2 : Vrest / 2;
            s.Ibatt = P / s.Vbus;
        }
        const Vnew = !braking ? Vrest : method === "Reverse" ? -Vrest : 0;  // s.V is duty·Vrest
        s.V = Math.abs(Vnew - s.V) > dVrate * h ? s.V + dVrate * h * Math.sign(Vnew - s.V) : Vnew;
    }

    // Stopping distance from each speed, read off one stop simulated from free speed at the battery's resting voltage.
    // shortcut: assumes a stop depends only on the speed it starts from (ignores the ~10 ms voltage ramp); upgrade if dt gets coarse
    const brakeV = [], brakeX = [];
    if (stopAtEnd) {
        const s = { x: 0, v: vmax * Math.max(1, Vrest / 12), V: Vrest, Vbus: Vrest, I: 0, slip: false };
        // coasting can take longer than the sim. time, so let this run up to a minute
        // coasting motors are disconnected, so nothing changes fast and 20 ms steps are plenty (about 10x fewer)
        const h = method === "Coast" ? Math.max(dt, 0.02) : dt;
        for (let k = 0; k < Math.max(tmax, 60) / h && !stopped(s); k++) { brakeV.push(s.v); brakeX.push(s.x); step(s, true, h); }
        brakeV.push(s.v); brakeX.push(s.x);
    }
    const stopDist = v => {  // brakeV falls as the stop goes on: find the first entry at or below v
        let lo = 0, hi = brakeV.length - 1;
        while (lo < hi) { const mid = (lo + hi) >> 1; brakeV[mid] <= v ? hi = mid : lo = mid + 1; }
        return brakeX[brakeX.length - 1] - brakeX[lo];
    };

    const out = { t: [], x: [], v: [], a: [], current: [], battery: [], slip: [], time: Infinity, minBattery: Vrest,
        freeSpeed: vmax,  // m/s
        pushCurrent: (Tslip_k / ratio / (km * eff) + If) / p.n };

    const s = { x: 0, v: 0, V: Vrest, Vbus: Vrest, I: 0, slip: false };
    let t = 0, braking = false, i = 0;
    let steady = false, toStop = 0;  // steady: the last step changed only x, so the next ones will too
    while (t < tmax) {
        // start braking once the distance left is no more than the stopping distance
        if (stopAtEnd && !braking && !stopAfter && !steady) toStop = stopDist(s.v);
        if (stopAtEnd && !braking && (stopAfter ? s.x > xmax : s.x + toStop >= xmax)) { braking = true; steady = false; out.brakeStart = i; }
        if (steady) s.x += s.v * dt + 0.5 * s.a * dt ** 2;
        else {
            const { v, V, Vbus, I, slip } = s;
            step(s, braking);
            steady = s.v === v && s.V === V && s.Vbus === Vbus && s.I === I && s.slip === slip;
        }
        i++;

        const battery = s.Vbus;
        if (keepSteps) { out.t.push(t); out.x.push(s.x); out.v.push(s.v); out.a.push(s.a); out.current.push(s.I); out.slip.push(s.slip); out.battery.push(battery); }
        out.minBattery = Math.min(out.minBattery, battery);

        if (stopAtEnd ? braking && stopped(s) : s.x > xmax) { out.time = t; break; }
        t += dt;
    }
    return out;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { motorModel, simulateSprint };
}
