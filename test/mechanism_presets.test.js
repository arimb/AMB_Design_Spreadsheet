const assert = require("node:assert/strict");
const presets = require("../src/js/math/mechanism_presets.js");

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

runTest("arm helper: uniform rod plus end weight, referred to the arm's end", () => {
    const out = presets.arm.helper.compute({ massA: 4, len: 0.6, massB: 2, assist: 5 });
    near(out.radius, 0.6);
    near(out.load, 9.81 * (2 + 2) - 5);        // torque g(4·0.3 + 2·0.6) − 5·0.6, over 0.6
    near(out.mass, 4 / 3 + 2);                 // (4·0.36/3 + 2·0.36) / 0.36
});

runTest("elevator helper: single, continuous and cascade rigging", () => {
    const one = presets.elevator.helper.compute({ r: 0.02, stages: 1, rig: 1, massB: 3, massA: 5, assist: 10 });
    assert.deepEqual([one.radius, one.mass], [0.02, 5]);
    near(one.load, 9.81 * 5 - 10);
    const cont = presets.elevator.helper.compute({ r: 0.02, stages: 3, rig: 0, massB: 3, massA: 5, assist: 0 });
    near(cont.radius, 0.02); near(cont.mass, 11); near(cont.load, 9.81 * 11);
    // cascade, 2 stages: carriage moves 2x the rope; stage 1 moves at half the carriage speed
    const cas = presets.elevator.helper.compute({ r: 0.02, stages: 2, rig: 1, massB: 4, massA: 5, assist: 0 });
    near(cas.radius, 0.04); near(cas.mass, 5 + 4 / 4); near(cas.load, 9.81 * (5 + 4 / 2));
    // rope torque must equal the real lifting torque: (5·2 + 4·1)·g·r
    near(cas.load * cas.radius, 9.81 * (5 * 2 + 4) * 0.02);
    assert.equal(presets.elevator.helper.fields.rig[3]({ stages: 1 }), false);
    assert.equal(presets.elevator.helper.fields.rig[3]({ stages: 2 }), true);
});

runTest("flywheel helper: solid disc plus geared inertia wheel", () => {
    const f = presets.flywheel.helper.compute({ r: 0.05, massA: 2, iMoi: 0, iRatio: 1 });
    near(f.mass, 1); assert.equal(f.load, 0);
    const w = presets.flywheel.helper.compute({ r: 0.05, massA: 2, iMoi: 0.001, iRatio: 2 });
    near(w.mass, (0.0025 + 0.004) / 0.0025);
});

runTest("winch and roller helpers", () => {
    const w = presets.winch.helper.compute({ r: 0.01, massA: 60, assist: 0 });
    near(w.load, 9.81 * 60); near(w.mass, 60); near(w.radius, 0.01);
    const ro = presets.roller.helper.compute({ r: 0.03, squeeze: 30, mu: 0.8 });
    assert.equal(ro.mass, 0); near(ro.load, 24);
    // free speed only until a squeeze is entered
    assert.equal(presets.roller.helper.fields.squeeze[1], "");
    assert.equal(presets.roller.helper.compute({ r: 0.03, squeeze: 0, mu: 0.8 }).load, 0);
});

runTest("custom has no helper; others list their fields", () => {
    assert.equal(presets.custom.helper, undefined);
    for (const k of ["arm", "elevator", "flywheel", "winch", "roller"])
        assert.ok(Object.keys(presets[k].helper.fields).length && presets[k].helper.how, k);
});
