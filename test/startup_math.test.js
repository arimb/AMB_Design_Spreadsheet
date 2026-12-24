const assert = require("node:assert/strict");
const { simulateMechanism, timeToTarget } = require("../src/js/math/startup_math.js");

function runTest(name, fn) {
    try {
        fn();
        console.log(`ok - ${name}`);
    } catch (error) {
        console.error(`not ok - ${name}`);
        throw error;
    }
}

const motor = { wf: 6380 * Math.PI / 30, Ts: 4.69, If: 1.5, Is: 257, voltage: 12, currentLimit: 60 };
const arm = { ...motor, radius: 0.6, mass: 5, load: 20, target: { type: "pos", value: Math.PI / 2 }, stopType: "Full Speed", dt: 0.001, tmax: 3 };

runTest("load too high returns not reached", () => {
    const p = { ...arm, radius: 0.0254, load: 10000 };
    assert.equal(timeToTarget(simulateMechanism(p, 1), p), Infinity);
});

runTest("a light mechanism at a big ratio gets the same time as with tiny steps", () => {
    for (const over of [{ mass: 60, radius: 0.0254, load: 600 }, { mass: 2, radius: 0.0254, load: 20 }]) for (const ratio of [75, 100, 150]) {
        const at = dt => { const p = { ...arm, ...over, target: { type: "pos", value: 30 }, tmax: 30, dt }; return timeToTarget(simulateMechanism(p, ratio), p); };
        const coarse = at(0.001), fine = at(0.00001);
        assert.ok(Math.abs(coarse / fine - 1) < 0.005, `${JSON.stringify(over)} ${ratio}:1 ${coarse} vs ${fine}`);
    }
});

runTest("arm reaches 90deg", () => {
    const t = timeToTarget(simulateMechanism(arm, 100), arm);
    assert.ok(t > 0.05 && t < 3, `time ${t}`);
});

runTest("higher current limit is not slower", () => {
    const hi = { ...arm, currentLimit: 120 };
    const lo = { ...arm, currentLimit: 40 };
    assert.ok(timeToTarget(simulateMechanism(hi, 100), hi) <= timeToTarget(simulateMechanism(lo, 100), lo));
});

runTest("velocity target stops at speed", () => {
    const p = { ...motor, radius: 0.05, mass: 1, load: 0, target: { type: "vel", value: 300 }, stopType: "Full Speed", dt: 0.001, tmax: 3 };
    const r = simulateMechanism(p, 1);
    assert.ok(r.v[r.v.length - 1] >= 300);
    assert.ok(Number.isFinite(timeToTarget(r, p)));
});

runTest("stopped type ends near target at low speed", () => {
    const p = { ...arm, stopType: "Stopped" };
    const r = simulateMechanism(p, 100);
    assert.ok(Number.isFinite(timeToTarget(r, p)));
    assert.ok(Math.abs(r.v[r.v.length - 1]) < Math.max(...r.v) * 0.2);
});

runTest("zero mass returns not-reached without hanging", () => {
    const p = { ...arm, mass: 0 };
    const r = simulateMechanism(p, 100);
    assert.equal(timeToTarget(r, p), Infinity);
    assert.ok(r.t.every(Number.isFinite));
});

runTest("unstable stiff sim is not reported as reached", () => {
    // light roller at a huge ratio: top speed 1.8 rad/s can never reach 180 rad/s
    const p = { wf: 6000 * Math.PI / 30, Ts: 6.38, If: 2, Is: 366, voltage: 12, currentLimit: 40, radius: 0.0254, mass: 0.227, load: 4.448,
        target: { type: "vel", value: 180 }, stopType: "At Speed", dt: 0.001, tmax: 1 };
    assert.equal(timeToTarget(simulateMechanism(p, 355), p), Infinity);
});

runTest("free current scales with voltage: no torque at the scaled free speed", () => {
    // no load, no limit, 10 V: top speed is 10/12 of free speed and the motor current there is If·10/12
    const p = { wf: 600, Ts: 4, If: 2, Is: 40, voltage: 10, currentLimit: 1e9, radius: 1, mass: 0.001, load: 0,
        target: { type: "vel", value: 1e9 }, stopType: "At Speed", dt: 0.001, tmax: 3 };  // time constant 0.15 s
    const r = simulateMechanism(p, 1);
    assert.ok(Math.abs(r.v.at(-1) - 500) < 0.5);
    assert.ok(Math.abs(r.current.at(-1) - 2 * 10 / 12) < 0.01);
});

runTest("a load just above the current-limited push is not simulated", () => {
    // limit 21 A pushes (21-2)·kT; at 20.5·kT the old check (21·kT) let it run and fall backwards
    const p = { wf: 600, Ts: 3.8, If: 2, Is: 40, voltage: 12, currentLimit: 21, radius: 1, mass: 1, load: 0.1 * 20.5,
        target: { type: "pos", value: 1 }, stopType: "Full Speed", dt: 0.001, tmax: 1 };
    const r = simulateMechanism(p, 1);
    assert.equal(r.t.length, 2);
    assert.equal(r.reached, false);
});

runTest("overhauling load runs past free speed instead of aborting", () => {
    const free = motor.wf / 100;  // output free speed at 100:1
    const p = { ...arm, load: -20, target: { type: "vel", value: 1.015 * free } };
    const t = timeToTarget(simulateMechanism(p, 100), p);
    assert.ok(t > 0 && t < 3, `time ${t}`);
});
