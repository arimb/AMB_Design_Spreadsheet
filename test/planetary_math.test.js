const assert = require("node:assert/strict");
const { motorTorque, allStacks, findStacks, loadMargin } = require("../src/js/math/planetary_math.js");
const TYPES = require("../src/ref/planetaries.json"), MOTORS = require("../src/ref/motors.json");
const MAX = TYPES["REV MAXPlanetary"], ULTRA = TYPES["REV UltraPlanetary"], VERSA = TYPES["Vex VersaPlanetary"];
const PX = TYPES["WCP PlanetaryX"], SPORT = TYPES["AndyMark Sport"];

function runTest(name, fn) {
    try { fn(); console.log(`ok - ${name}`); }
    catch (error) { console.error(`not ok - ${name}`); throw error; }
}
const near = (a, b, tol = 0.006) => assert.ok(Math.abs(a - b) <= Math.abs(b) * tol, `${a} vs ${b}`);
const labels = s => s.stages.map(x => x.label).join(" ");
const stack = (type, text) => allStacks(type).find(s => labels(s) === text) ?? assert.fail(`no stack ${text}`);
const margin = (type, text, motor, ilim) => loadMargin(type, stack(type, text), motorTorque(MOTORS[motor], ilim));

runTest("motor torque: linear in current, never above stall, 100 A when no limit is given", () => {
    near(motorTorque(MOTORS["Kraken X60"], 374.4), 7.16);
    near(motorTorque(MOTORS["Kraken X60"], 1000), 7.16);
    assert.equal(motorTorque(MOTORS["Kraken X60"], 2), 0);
    assert.equal(motorTorque(MOTORS["Kraken X60"], NaN), motorTorque(MOTORS["Kraken X60"], 100));
    near(motorTorque(MOTORS["NEO 550"], NaN), 0.97);
});

runTest("MAXPlanetary at 80 A agrees with REV's chart: 144:1 holds, 180:1 doesn't", () => {
    for (const m of ["NEO Vortex", "Falcon 500", "Kraken X60"]) {
        assert.ok(margin(MAX, "9:1 4:1 4:1", m, 80).margin >= MAX.pass, m);
        assert.ok(margin(MAX, "9:1 5:1 4:1", m, 80).margin < MAX.pass, m);
    }
    near(margin(MAX, "5:1 5:1 5:1", "NEO 1.1", 80).margin, 0.97);  // stricter than REV, which allows these two
    near(margin(MAX, "9:1 4:1 4:1", "NEO 1.1", 80).margin, 0.88);
});

runTest("PlanetaryX at 120 A, 125:1: just under 1.1, like WCP says", () => {
    const r = margin(PX, "5:1 5:1 5:1", "Kraken X60", 120);
    near(r.margin, 1.09);
    assert.equal(r.weak, "5:1");
});

runTest("UltraPlanetary with a NEO 550: 30.4:1 holds, 37.9:1 doesn't, as in REV's chart", () => {
    near(stack(ULTRA, "4:1 3:1 3:1").ratio, 30.4);
    near(margin(ULTRA, "4:1 3:1 3:1", "NEO 550", NaN).margin, 1.36);
    near(margin(ULTRA, "4:1 4:1 3:1", "NEO 550", NaN).margin, 1.09);
});

runTest("VersaPlanetary 50:1: the 10:1 goes first and the output shaft limits it to 154 Nm", () => {
    const r = loadMargin(VERSA, stack(VERSA, "10:1 5:1"), 1);
    near(r.margin * 50, 154);
    assert.equal(r.weak, "output");
    near(loadMargin(VERSA, stack(VERSA, "10:1"), 1).margin * 10, 100);
});

runTest("stage order: weakest nearest the motor, then the highest reduction", () => {
    stack(MAX, "9:1 5:1 3:1"); stack(MAX, "9:1 2:1 4:1"); stack(VERSA, "7:1 5:1 3:1"); stack(PX, "5:1 4:1 3:1");
});

runTest("the search finds every combination, closest first", () => {
    for (const type of [MAX, ULTRA, VERSA, PX]) for (const desired of [1.5, 5, 20, 60, 125]) {
        const r = type.stages.map(s => Array.isArray(s.ratio) ? s.ratio[0] / s.ratio[1] : s.ratio), seen = new Set();
        const walk = picked => {
            if (picked.length) seen.add([...picked].sort().join());
            if (picked.length < type.max) r.forEach((_, i) => walk([...picked, i]));
        };
        walk([]);
        const want = [...seen].map(k => k.split(",").reduce((p, i) => p * r[i], 1)).filter(x => x > 0.66*desired && x < 1.5*desired);
        const got = findStacks(type, desired).map(s => s.ratio);
        const sorted = a => [...a].sort((x, y) => x - y);
        assert.equal(got.length, want.length);
        sorted(got).forEach((x, i) => near(x, sorted(want)[i], 1e-9));
        const off = got.map(x => Math.max(x/desired, desired/x));
        off.forEach((x, i) => assert.ok(!i || x >= off[i-1] - 1e-9));
    }
    assert.equal(labels(findStacks(MAX, 9)[0]), "9:1");  // before 3 x 3: fewer stages
});

runTest("no empty gearboxes, none above the stage limit, nothing for impossible ratios", () => {
    for (const type of Object.values(TYPES)) {
        for (const s of allStacks(type)) assert.ok(s.stages.length >= 1 && s.stages.length <= (type.max ?? 3));
        for (const bad of [NaN, 0, -5, 0.5, 10000]) assert.deepEqual(findStacks(type, bad), []);
    }
    for (const d of [1, 1.2]) assert.deepEqual(findStacks(PX, d), []);
});

runTest("AndyMark Sport: fixed gearboxes, SD and HD apart, each with its own rating", () => {
    const at16 = findStacks(SPORT, 16).filter(s => s.ratio === 16);
    assert.deepEqual(at16.map(s => s.version).sort(), ["HD", "SD"]);
    const top = findStacks(SPORT, 100)[0];
    assert.equal(top.ratio, 100);
    near(loadMargin(SPORT, top, 1).margin * 100, 140 * 1.3558);
    assert.equal(loadMargin(SPORT, top, 1).weak, "gearbox");
});

runTest("two 9:1 stages are marked as not recommended by REV, and listed after an equal stack", () => {
    assert.ok(stack(MAX, "9:1 9:1").avoid && stack(MAX, "9:1 9:1 4:1").avoid);
    assert.ok(!stack(MAX, "9:1 3:1 3:1").avoid && !stack(VERSA, "9:1 9:1").avoid);
    assert.equal(labels(findStacks(MAX, 81)[0]), "9:1 3:1 3:1");
});
