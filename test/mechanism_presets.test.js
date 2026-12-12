const assert = require("node:assert/strict");
const presets = require("../js/mechanism_presets.js");

function runTest(name, fn) {
    try {
        fn();
        console.log(`ok - ${name}`);
    } catch (error) {
        console.error(`not ok - ${name}`);
        throw error;
    }
}

const DEG = 0.01745, INCH = 0.0254, RPM = 0.10472, FTS = 0.3048, LBS = 4.448;

runTest("every preset has all fields", () => {
    assert.deepEqual(Object.keys(presets), ["arm", "elevator", "flywheel", "winch", "roller", "custom"]);
    for (const [key, p] of Object.entries(presets)) {
        for (const f of ["name", "icon", "blurb", "radiusLabel", "radiusHint", "massLabel", "massHint", "loadLabel", "loadHint"])
            assert.ok(typeof p[f] === "string" && p[f].length, `${key}.${f}`);
        for (const f of ["radius", "radiusUnit", "mass", "massUnit", "load", "loadUnit"])
            assert.ok(typeof p.defaults[f] === "number", `${key}.defaults.${f}`);
    }
});

runTest("targets match spec", () => {
    assert.deepEqual(presets.arm.target, { type: "pos", unitKind: "rot", value: 90, unit: DEG });
    assert.deepEqual(presets.elevator.target, { type: "pos", unitKind: "lin", value: 48, unit: INCH });
    assert.deepEqual(presets.flywheel.target, { type: "vel", unitKind: "rot", value: 4000, unit: RPM });
    assert.deepEqual(presets.winch.target, { type: "pos", unitKind: "lin", value: 24, unit: INCH });
    assert.deepEqual(presets.roller.target, { type: "vel", unitKind: "lin", value: 15, unit: FTS });
});

runTest("winch defaults to robot weight at 10 V", () => {
    assert.equal(presets.winch.defaults.load, 154);
    assert.equal(presets.winch.defaults.loadUnit, LBS);
    assert.equal(presets.winch.defaults.volt, 10);
});

runTest("custom keeps old startup defaults", () => {
    assert.deepEqual(presets.custom.defaults, { radius: 24, radiusUnit: INCH, mass: 10, massUnit: 0.4535, load: 50, loadUnit: LBS });
    assert.deepEqual(presets.custom.target, { type: "pos", unitKind: "rot", value: 90, unit: DEG });
});

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${a} != ${b}`);

runTest("arm helper: gravity torque and inertia about the pivot, referred to the radius", () => {
    // 5 kg uniform bar, CoM 0.4 m; 2 kg at 0.8 m; no counterbalance; radius 0.5 m
    const out = presets.arm.helper.compute({ massA: 5, com: 0.4, armShape: 4 / 3, massB: 2, distB: 0.8, assistPct: 0, r: 0.5 });
    near(out.load, 9.81 * (5 * 0.4 + 2 * 0.8) / 0.5);
    near(out.mass, (4 / 3 * 5 * 0.16 + 2 * 0.64) / 0.25);
    const half = presets.arm.helper.compute({ massA: 5, com: 0.4, armShape: 1, massB: 0, distB: 0, assistPct: 50, r: 0.4 });
    near(half.load, 9.81 * 5 / 2);
    near(half.mass, 5);
});

runTest("elevator and winch helpers: weight minus spring help", () => {
    const e = presets.elevator.helper.compute({ massA: 6, massB: 1, assist: 20, r: 0.02 });
    near(e.load, 9.81 * 7 - 20);
    near(e.mass, 7);
    const w = presets.winch.helper.compute({ massA: 60, assist: 0, r: 0.01 });
    near(w.load, 9.81 * 60);
    near(w.mass, 60);
});

runTest("flywheel and roller helpers: shape factor gives effective mass", () => {
    const f = presets.flywheel.helper.compute({ massA: 2, wheelShape: 0.5, r: 0.05 });
    near(f.mass, 1);
    assert.equal(f.load, undefined);
    const ro = presets.roller.helper.compute({ massA: 0.4, wheelShape: 1, squeeze: 30, mu: 0.8, r: 0.03 });
    near(ro.mass, 0.4);
    near(ro.load, 24);
});

runTest("custom has no helper; others list their fields", () => {
    assert.equal(presets.custom.helper, undefined);
    for (const k of ["arm", "elevator", "flywheel", "winch", "roller"])
        assert.ok(Object.keys(presets[k].helper.fields).length && presets[k].helper.how, k);
});
