const assert = require("node:assert/strict");

const { maxMotorTorque, calculateMechanismValues, solveMechanismRatio, calculateMechanismGraphLimits } = require("../src/js/math/mechanism_math.js");
const { toNumber, formatValue } = require("../src/js/math/shared.js");

function runTest(name, fn) {
    try {
        fn();
        console.log(`ok - ${name}`);
    } catch (error) {
        console.error(`not ok - ${name}`);
        throw error;
    }
}

runTest("shared numeric helpers preserve calculator coercion", () => {
    assert.equal(toNumber("12.5"), 12.5);
    assert.equal(toNumber("", 7), 7);
    assert.equal(formatValue(1.2349, 3), 1.235);
});

runTest("mechanism math matches the legacy formula behavior", () => {
    const state = {
        wf: 60,
        Ts: 10,
        If: 1,
        Is: 11,
        radius: 2,
        load: 5,
        motorCount: 2,
        voltage: 12,
        rotFUnit: 0.10472,
        linFUnit: 0.5,
        stLoadUnit: 0.25,
        rotLUnit: 0.10472,
        linLUnit: 0.5
    };

    const ratio = 5;
    const values = calculateMechanismValues(state, ratio);
    const legacyValues = [
        state.wf / ratio / state.rotFUnit,
        state.wf / ratio * state.radius / state.linFUnit,
        state.Ts * ratio / state.radius / state.stLoadUnit,
        state.wf / ratio * (1 - (state.load * state.radius) / (state.Ts * ratio)) / state.rotLUnit,
        state.wf / ratio * (1 - (state.load * state.radius) / (state.Ts * ratio)) * state.radius / state.linLUnit,
        ((state.Is - state.If) / state.Ts * state.radius * state.load / ratio + state.If) / state.motorCount,
        state.radius * state.load / ratio / state.Ts * state.voltage,
        (
            (state.wf / ratio * (1 - (state.load * state.radius) / (state.Ts * ratio)) * state.radius / state.linLUnit)
            * state.linLUnit * state.load
        ) / (
            (((state.Is - state.If) / state.Ts * state.radius * state.load / ratio + state.If) / state.motorCount)
            * state.motorCount * state.voltage
        )
    ];

    assert.deepEqual(values.map(value => Number(value.toFixed(6))), legacyValues.map(value => Number(value.toFixed(6))));
});

runTest("mechanism graph limits match the legacy formula behavior", () => {
    const limits = calculateMechanismGraphLimits({
        load: 50,
        radius: 0.1,
        Ts: 4,
        Is: 40,
        If: 2
    });

    assert.equal(Number(limits.min.toFixed(6)), Number((2 * 50 * 0.1 / 4).toFixed(6)));
    assert.equal(Number(limits.max.toFixed(6)), Number((0.1 * 50 / 4 * (1 + Math.sqrt(40 / 2))).toFixed(6)));
});

runTest("stall load is capped by the current limit", () => {
    const st = { Ts: 4, Is: 40, If: 2, radius: 0.1, load: 0, wf: 500, motorCount: 1, voltage: 12,
        rotFUnit: 1, linFUnit: 1, stLoadUnit: 1, rotLUnit: 1, linLUnit: 1 };
    assert.equal(maxMotorTorque(st), 4);  // no limit
    assert.equal(maxMotorTorque({ ...st, currentLimit: Infinity }), 4);  // blank field = unlimited
    assert.equal(maxMotorTorque({ ...st, currentLimit: 100 }), 4);  // limit above stall
    assert.ok(Math.abs(maxMotorTorque({ ...st, currentLimit: 21 }) - 2) < 1e-12);  // (21-2)/(40-2) of stall
    assert.ok(Math.abs(calculateMechanismValues({ ...st, currentLimit: 21 }, 10)[2] - 2 * 10 / 0.1) < 1e-9);
});

console.log("all tests passed");
runTest("solveMechanismRatio reverses every details field", () => {
    const st = { wf: 600, Ts: 9, If: 4, Is: 200, radius: 0.05, load: 40, motorCount: 2, voltage: 12, currentLimit: 80,
        rotFUnit: 6.283, linFUnit: 0.3048, stLoadUnit: 1, rotLUnit: 0.10472, linLUnit: 1 };
    for (const ratio of [3, 12.5, 60]) {
        const v = calculateMechanismValues(st, ratio);
        // same order as calculateMechanismValues; ratios above the max-power ratio, where the loaded-speed root is unique
        ["rot_f", "lin_f", "st_load", "rot_l", "lin_l", "current", "st_volt"].forEach((key, i) => {
            const got = solveMechanismRatio(st, key, v[i]);
            assert.ok(Math.abs(got - ratio) / ratio < 1e-9, `${key} at ${ratio}:1 gave ${got}`);
        });
    }
    assert.ok(isNaN(solveMechanismRatio(st, "rot_f", 0)));
    assert.ok(isNaN(solveMechanismRatio(st, "rot_l", 1e6)));  // faster than any ratio allows with this load
    assert.ok(isNaN(solveMechanismRatio(st, "current", 1)));  // below free current
});
