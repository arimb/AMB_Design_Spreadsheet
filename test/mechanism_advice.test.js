const assert = require("node:assert/strict");
const { sweepRatios, autoMaxTime, holdCheck, currentCheck, recommendRange } = require("../src/js/math/mechanism_advice.js");

function runTest(name, fn) {
    try {
        fn();
        console.log(`ok - ${name}`);
    } catch (error) {
        console.error(`not ok - ${name}`);
        throw error;
    }
}

const arm = { wf: 6380 * Math.PI / 30, Ts: 4.69, If: 1.5, Is: 257, voltage: 12, currentLimit: 60,
    radius: 0.6, mass: 5, load: 20, target: { type: "pos", value: Math.PI / 2 }, stopType: "Full Speed", dt: 0.001, tmax: 3 };

runTest("holdCheck levels", () => {
    assert.equal(holdCheck(150, 100).level, "ok");
    assert.equal(holdCheck(120, 100).level, "warn");
    assert.equal(holdCheck(90, 100).level, "bad");
    assert.equal(holdCheck(150, 0).level, "ok");
});

runTest("pushCheck: under 1 lb fails, under 5 lb warns", () => {
    const { pushCheck } = require("../src/js/math/mechanism_advice.js");
    assert.deepEqual([0, 4, 5, 22, 23, 100].map(n => pushCheck(n, "x").level), ["bad", "bad", "warn", "warn", "ok", "ok"]);
});

runTest("currentCheck levels", () => {
    assert.equal(currentCheck(30, 40).level, "ok");
    assert.equal(currentCheck(300, Infinity).level, "ok");  // blank limit = unlimited
    assert.equal(currentCheck(50, 40).level, "warn");
});

const sweep = [{ ratio: 10, time: 1 }, { ratio: 20, time: 0.5 }, { ratio: 30, time: 0.54 }, { ratio: 40, time: 0.7 }];

runTest("recommendRange picks fastest and 10% band", () => {
    assert.deepEqual(recommendRange(sweep, () => true), { best: 20, min: 20, max: 30 });
});

runTest("recommendRange skips ratios that fail hold check", () => {
    assert.deepEqual(recommendRange(sweep, r => r >= 30), { best: 30, min: 30, max: 30 });
});

runTest("recommendRange returns null when nothing passes", () => {
    assert.equal(recommendRange(sweep.map(s => ({ ...s, time: Infinity })), () => true), null);
});

runTest("sweepRatios is geometric and inclusive", () => {
    const s = sweepRatios(arm, 1, 1000, 30);
    assert.equal(s.length, 31);
    assert.ok(Math.abs(s[0].ratio - 1) < 1e-9 && Math.abs(s[30].ratio - 1000) < 1e-6);
    assert.ok(s.some(x => Number.isFinite(x.time)));
});

runTest("autoMaxTime is within bounds", () => {
    const t = autoMaxTime(arm, 1, 1000);
    assert.ok(t >= 1 && t <= 30, `t ${t}`);
});

runTest("autoMaxTime caps when nothing can reach", () => {
    assert.equal(autoMaxTime({ ...arm, load: 1e7 }, 1, 1000), 30);
});

runTest("ratioForSpeed hits the target speed, null when unreachable", () => {
    const { ratioForSpeed } = require("../src/js/math/mechanism_advice.js");
    assert.ok(Math.abs(ratioForSpeed(600, 5, 0, 400, 0.8) - 1.2) < 1e-9);   // free speed only
    const n = ratioForSpeed(600, 5, 1, 50, 1);
    assert.ok(Math.abs(600 / n * (1 - 1 / (5 * n)) - 50) < 1e-9);
    assert.ok(n > 2 * 1 / 5);
    assert.equal(ratioForSpeed(600, 0.01, 10, 400, 1), null);
});
