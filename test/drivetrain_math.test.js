const assert = require("node:assert/strict");
const { motorModel, simulateSprint } = require("../src/js/math/drivetrain_math.js");

function runTest(name, fn) {
    try { fn(); console.log(`ok - ${name}`); }
    catch (error) { console.error(`not ok - ${name}`); throw error; }
}

// The page's simulate() before drivetrain_math.js (commit 76f3429), copied verbatim with a stub $ for its inputs.
// fixed: apply the two deliberate fixes (motor model R/ke, position from the step's starting speed), to check the
// rest of the loop is unchanged.
let inputs, wf, Ts, If, Is, eff;
const $ = sel => ({ val: () => String(inputs[sel.slice(1)] ?? "") });
function oldSimulate(ratio, fixed) {
    const xmax = $("#dist").val() * $("#dist-u").val();
    const tmax = $("#tmax").val();
    const dt = $("#dt").val() / 1000;

    const Vrest = parseFloat($("#vrest").val());
    const Rtot = $("#resistance").val() / 1000;
    const Imax = $("#ilim").val() ? $("#ilim").val() * $("#mot_num").val() : Infinity;
    const Isupply = $("#slim").val() ? $("#slim").val() * $("#mot_num").val() : Infinity;
    const Pmax = Isupply < Infinity ? Math.max(0, Isupply * (Vrest - Rtot * Isupply)) : Infinity;  // motor power the battery gives at the supply limit
    const dVrate = $("#vramp").val() ? $("#vramp").val() : 1200;  // V/s

    const m = $("#weight").val() * $("#weight-u").val();
    const r = $("#wheel_diam").val() / 2 * $("#wheel_diam-u").val();
    const mu_s = $("#cofs").val() * ($("#driven_weight").val() / 100);
    const mu_k = $("#cofk").val() * ($("#driven_weight").val() / 100);

    const km = Ts / (Is - If);
    const ke = fixed ? 12 * (1 - If / Is) / wf : 12 / wf;
    const R = fixed ? 12 / Is : 12 / (Is - If);
    const L = 1e-4;  // [H], approximately
    const Tslip_s = 9.8 * m * mu_s * r;
    const Tslip_k = 9.8 * m * mu_k * r;
    const vmax = wf / ratio * r;
    const stopAtEnd = $("#stop-type").val() !== "No Stop";
    const stopAfter = $("#stop-type").val() === "Stop After";  // full power past the distance, then stop
    const method = $("#stop-method").val();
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
        if (fixed) { s.x += s.v * h + 0.5 * s.a * h ** 2; s.v += s.a * h; }
        else { s.v += s.a * h; s.x += s.v * h + 0.5 * s.a * h ** 2; }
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
        freeSpeed: vmax / $("#free_speed-u").val(),
        pushCurrent: (Tslip_k / ratio / (km * eff) + If) / $("#mot_num").val() };

    const s = { x: 0, v: 0, V: Vrest, Vbus: Vrest, I: 0, slip: false };
    let t = 0, braking = false;
    while (t < tmax) {
        // start braking once the distance left is no more than the stopping distance
        if (stopAtEnd && !braking && (stopAfter ? s.x > xmax : s.x + stopDist(s.v) >= xmax)) { braking = true; out.brakeStart = out.t.length; }
        step(s, braking);

        const battery = s.Vbus;
        out.t.push(t); out.x.push(s.x); out.v.push(s.v); out.a.push(s.a); out.current.push(s.I); out.slip.push(s.slip); out.battery.push(battery);
        out.minBattery = Math.min(out.minBattery, battery);

        if (stopAtEnd ? braking && stopped(s) : s.x > xmax) { out.time = t; break; }
        t += dt;
    }
    return out;
}

// Page defaults (4 NEO-like motors, 154 lbs, 4 in wheels, 20 ft, stop with brake mode)
const PAGE = { "dist": 20, "dist-u": 0.3048, "tmax": 10, "dt": 1, "vrest": 12.7, "resistance": 25, "ilim": "", "slim": "",
    "vramp": "", "weight": 154, "weight-u": 0.453592, "wheel_diam": 4, "wheel_diam-u": 0.0254, "cofs": 1.6, "cofk": 1.4,
    "driven_weight": 100, "stop-type": "Predictive", "stop-method": "Brake", "free_speed-u": 0.3048, "mot_num": 4 };
const MOTOR = { wf: 5676 * Math.PI / 30, Ts: 2.6 * 4, If: 1.8 * 4, Is: 105 * 4, eff: 0.8 };

function setup(over) {
    inputs = { ...PAGE, ...over };
    ({ wf, Ts, If, Is, eff } = { ...MOTOR, ...over.motor });
    const opt = id => inputs[id] === "" ? null : +inputs[id];
    return { wf, Ts, If, Is, eff, n: +inputs["mot_num"], xmax: inputs.dist * inputs["dist-u"], tmax: +inputs.tmax, dt: inputs.dt / 1000,
        Vrest: +inputs.vrest, Rtot: inputs.resistance / 1000, ilim: opt("ilim"), slim: opt("slim"), vramp: opt("vramp"),
        m: inputs.weight * inputs["weight-u"], r: inputs.wheel_diam / 2 * inputs["wheel_diam-u"], cofs: +inputs.cofs, cofk: +inputs.cofk,
        driven: inputs.driven_weight / 100, stopType: inputs["stop-type"], stopMethod: inputs["stop-method"] };
}

const CASES = [
    {}, { ilim: 40 }, { slim: 30, ilim: 60 }, { vramp: 24 }, { "stop-type": "No Stop" }, { "stop-method": "Coast" },
    { "stop-method": "Reverse", ilim: 80 }, { "stop-type": "Stop After" }, { cofs: 0.3, cofk: 0.25 }, { dist: 50, weight: 125 },
    { motor: { wf: 6000 * Math.PI / 30, Ts: 7.09 * 2, If: 2 * 2, Is: 366 * 2 }, mot_num: 2 },
    // long enough to cruise at a constant speed, where the module skips the motor math
    { dist: 1500, tmax: 150 }, { dist: 1500, tmax: 150, "stop-type": "Stop After" }, { dist: 5000, tmax: 60, "stop-type": "No Stop" }
];

runTest("module matches the old page loop with the two fixes applied, bit for bit", () => {
    for (const c of CASES) for (const ratio of [4, 6.75, 12]) {
        const p = setup(c), a = simulateSprint(p, ratio), b = oldSimulate(ratio, true);
        b.freeSpeed *= inputs["free_speed-u"];
        assert.deepEqual(a, b, JSON.stringify(c) + " ratio " + ratio);
        const totals = simulateSprint(p, ratio, false);
        for (const k of ["time", "minBattery", "freeSpeed", "pushCurrent", "brakeStart"]) assert.equal(totals[k], a[k], k);
    }
});

runTest("raising the supply limit never makes the sprint slower", () => {
    const time = slim => simulateSprint(setup({ mot_num: 6, ilim: 40, slim, motor: { wf: 594, Ts: 2.6 * 6, If: 1.8 * 6, Is: 105 * 6 } }), 6.5).time;
    const times = [20, 40, 50, 100, 200, ""].map(time);
    for (let i = 1; i < times.length; i++) assert.ok(times[i] <= times[i - 1] + 1e-9, times.join());
});

runTest("motor model gives the spec stall torque and free speed at 12 V", () => {
    for (const [wf, Ts, If, Is] of [[594, 2.6, 1.8, 105], [553, 2.42, 2.7, 131], [628, 7.09, 2, 366]]) {
        const { km, ke, R } = motorModel(wf, Ts, If, Is);
        assert.ok(Math.abs((12 / R - If) * km - Ts) < 1e-12, "stall torque");
        assert.ok(Math.abs((12 - If * R) / ke - wf) < 1e-9, "free speed");
    }
});

runTest("position follows the average speed of each step", () => {
    const p = setup({}), sim = simulateSprint(p, 6.75);
    for (let i = 1; i < sim.x.length; i++)
        assert.ok(Math.abs(sim.x[i] - sim.x[i - 1] - (sim.v[i - 1] + sim.v[i]) / 2 * p.dt) < 1e-12, "step " + i);
});

runTest("fixes change the default sprint by under 3%", () => {
    for (const c of CASES) {
        setup(c);
        const a = oldSimulate(6.75, true).time, b = oldSimulate(6.75, false).time;
        if (Number.isFinite(b)) assert.ok(Math.abs(a / b - 1) < 0.03, `${JSON.stringify(c)}: ${b} -> ${a}`);
    }
});
