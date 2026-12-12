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
