const assert = require("node:assert/strict");

const { maxMotorTorque, calculateMechanismValues, calculateMechanismGraphLimits } = require("../src/js/math/mechanism_math.js");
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
    assert.equal(maxMotorTorque({ ...st, currentLimit: 100 }), 4);  // limit above stall
    assert.ok(Math.abs(maxMotorTorque({ ...st, currentLimit: 21 }) - 2) < 1e-12);  // (21-2)/(40-2) of stall
    assert.ok(Math.abs(calculateMechanismValues({ ...st, currentLimit: 21 }, 10)[2] - 2 * 10 / 0.1) < 1e-9);
});

console.log("all tests passed");