const assert = require("node:assert/strict");
const { FRICTION, SCREW_MATERIALS, END_SUPPORTS, screwProps, solveForce, bucklingLoad, whipSpeed } = require("../src/js/math/lead_screw_math.js");

function runTest(name, fn) {
    try { fn(); console.log(`ok - ${name}`); }
    catch (error) { console.error(`not ok - ${name}`); throw error; }
}
const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= Math.abs(b) * tol, `${a} vs ${b}`);
const IN = 0.0254, LB = 4.448, RPM = 2*Math.PI/60;
const acme = (mu = 0.2, starts = 1, angle = 29) => screwProps(0.5*IN, 0.1*IN, starts, angle, mu);

// Forces on the unrolled thread: normal N and friction mu*N carry the load of 1 N along the screw.
// dir 1 pushes up the ramp, -1 down it. Returns torque per newton.
function balance(d, p, starts, angle, mu, dir) {
    const dm = d - p/2, ramp = Math.atan(starts*p / (Math.PI*dm)), c = Math.cos(angle/2 * Math.PI/180);
    const N = 1 / (c*Math.cos(ramp) - dir*mu*Math.sin(ramp));
    return dir * N * (c*Math.sin(ramp) + dir*mu*Math.cos(ramp)) * dm/2;
}

runTest("raise and lower torque match a force balance on the thread", () => {
    for (const angle of [0, 29, 30, 90]) for (const starts of [1, 4]) for (const mu of [0.05, 0.2]) {
        const s = acme(mu, starts, angle);
        near(s.raise, balance(0.5*IN, 0.1*IN, starts, angle, mu, 1), 1e-9);
        near(s.lower, balance(0.5*IN, 0.1*IN, starts, angle, mu, -1), 1e-9);
    }
});

runTest("Shigley example 8-1: 32 mm square double thread, 6.4 kN", () => {
    const s = screwProps(0.032, 0.004, 2, 0, 0.08);  // without the collar: 15.94 and -0.466 N m
    near(6400 * s.raise, 15.94);
    near(6400 * s.lower, -0.466, 0.01);
});

runTest("efficiency is 1 without friction, and work out over work in with it", () => {
    near(acme(0).eff, 1, 1e-9);
    const s = acme(0.2);
    near(s.eff, s.lead / (2*Math.PI*s.raise), 1e-9);
    near(s.radius, 0.1*IN / (2*Math.PI), 1e-9);
});

runTest("backdrivable exactly when the lower torque is negative", () => {
    assert.equal(acme(0.2).backdrivable, false);
    assert.equal(acme(0.1, 4).backdrivable, true);
    for (const starts of [1, 2, 3, 4, 8]) for (const mu of [0.05, 0.1, 0.2]) {
        const s = acme(mu, starts);
        assert.equal(s.backdrivable, s.lower < 0);
    }
});

runTest("every given value leads back to the same force", () => {
    for (const s of [acme(0.2), acme(0.1, 4)]) {
        const F = 667, values = {force: F, traise: F*s.raise, tlower: F*s.lower, lraise: F*s.raise/s.radius, llower: F*s.lower/s.radius};
        for (const [given, value] of Object.entries(values)) near(solveForce(s, given, value), F, 1e-9);
    }
});

runTest("impossible screws", () => {
    for (const [d, p, n, a] of [[0, 1, 1, 29], [1, 0, 1, 29], [1, 1, 1, 29], [1, 2, 1, 29], [1, 0.1, 0, 29], [1, 0.1, 1, 180], [1, 0.1, 1, -1], [NaN, 0.1, 1, 29]])
        assert.equal(screwProps(d, p, n, a, 0.1), null);
    const stuck = screwProps(0.01, 0.002, 60, 29, 0.3);
    assert.ok(Number.isNaN(stuck.raise) && Number.isNaN(stuck.eff));
    assert.ok(Number.isNaN(solveForce(stuck, "traise", 1)));
    assert.equal(FRICTION["Brass"]["Bronze"], null);
});

runTest("buckling: reference values", () => {
    const dr = 0.4*IN;
    near(bucklingLoad(dr, 24*IN, "bearings", "Steel") / LB, 643);
    near(bucklingLoad(dr, 6*IN, "bearings", "Steel") / LB, 4052);
    near(bucklingLoad(dr, 24*IN, "free", "Steel") / LB, 643/4);
    near(bucklingLoad(dr, 48*IN, "solid", "Steel") / LB, 643);
});

runTest("buckling: the two formulas meet, and never pass the yield load", () => {
    for (const material of Object.keys(SCREW_MATERIALS)) {
        const {E, Sy} = SCREW_MATERIALS[material], dr = 0.01, L = Math.sqrt(2*Math.PI**2*E/Sy) * dr/4;
        near(bucklingLoad(dr, L*0.99999, "bearings", material), bucklingLoad(dr, L*1.00001, "bearings", material), 1e-3);
        assert.ok(bucklingLoad(dr, 0.001, "bearings", material) <= Sy * Math.PI/4 * dr**2);
    }
});

runTest("whipping speed: reference value and end supports", () => {
    near(whipSpeed(0.4*IN, 24*IN, "bearings", "Steel") / RPM, 3302);
    // each c = x^2, where x solves the beam's own vibration equation for those ends
    const {cos, cosh, tan, tanh} = Math, x = ends => Math.sqrt(END_SUPPORTS[ends].c);
    near(x("bearings"), Math.PI, 1e-3);
    near(tan(x("mixed")), tanh(x("mixed")), 0.01);
    near(cos(x("solid")), 1/cosh(x("solid")), 0.05);
    near(cos(x("free")), -1/cosh(x("free")), 0.01);
});
