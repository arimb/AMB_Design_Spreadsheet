const assert = require("node:assert/strict");
const { sectionProps, bendBetween, bendCantilever, bendBetweenBearings, bendOverhang, twistAngle } = require("../src/js/math/beam_bend_math.js");

function runTest(name, fn) {
    try { fn(); console.log(`ok - ${name}`); }
    catch (error) { console.error(`not ok - ${name}`); throw error; }
}
const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= Math.abs(b) * tol, `${a} vs ${b}`);

// A and I (about the axis across the force) by summing small cells, independent of the formulas
function integrate(inside, size, n = 1000) {
    const d = size / n;
    let A = 0, I = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = (i + 0.5) * d - size/2, y = (j + 0.5) * d - size/2;
        if (inside(x, y)) { A += d*d; I += y*y * d*d; }
    }
    return {A, I};
}
const box = (w, h) => (x, y) => Math.abs(x) <= w/2 && Math.abs(y) <= h/2;
const disc = d => (x, y) => x*x + y*y <= d*d/4;
const SHAPES = {
    "Hex": [{hex: 12.7}, (x, y) => [0, 60, 120].every(a => Math.abs(x*Math.cos(a*Math.PI/180) + y*Math.sin(a*Math.PI/180)) <= 6.35)],
    "Round": [{od: 12.7}, disc(12.7)],
    "Round Tube": [{od: 25.4, thick: 3.2}, (x, y) => disc(25.4)(x, y) && !disc(19)(x, y)],
    "Rectangle": [{width: 10, height: 20}, box(10, 20)],
    "Rectangular Tube": [{width: 25, height: 50, thick: 3}, (x, y) => box(25, 50)(x, y) && !box(19, 44)(x, y)],
};
for (const [type, [dims, inside]] of Object.entries(SHAPES))
    runTest(`${type}: A and I match a numeric sum over the shape`, () => {
        const got = sectionProps(type, dims), want = integrate(inside, 60, 2400);
        near(got.A, want.A); near(got.I, want.I);
    });

runTest("torsion: round J is 2I, square solid is 0.1406 b^4, thin square tube is (b-t)^3 t", () => {
    const tube = sectionProps("Round Tube", {od: 25.4, thick: 3.2});
    near(tube.J, 2 * tube.I, 1e-9);
    near(sectionProps("Rectangle", {width: 10, height: 10}).J, 1406);
    near(sectionProps("Rectangular Tube", {width: 25.4, height: 25.4, thick: 1.5}).J, 1.5 * 23.9**3, 1e-9);
});

runTest("impossible shapes give null", () => {
    assert.equal(sectionProps("Hex", {hex: NaN}), null);
    assert.equal(sectionProps("Round Tube", {od: 10, thick: 6}), null);
    assert.equal(sectionProps("Rectangular Tube", {width: 10, height: 30, thick: 5}), null);
    assert.equal(sectionProps("Rectangle", {width: 10, height: NaN}), null);
});

runTest("deflection and twist match the textbook cases", () => {
    near(bendBetween(100, 1, 0.5, 70e9, 1e-9), 100 / (192 * 70), 1e-9);  // F l^3 / 192EI
    near(bendBetween(100, 1, 0.3, 70e9, 1e-9), bendBetween(100, 1, 0.7, 70e9, 1e-9), 1e-9);
    near(bendCantilever(100, 1, 1, 70e9, 1e-9), 100 / (3 * 70), 1e-9);  // F l^3 / 3EI
    near(twistAngle(10, 1, 26e9, 1e-9), 10 / 26 * 180/Math.PI, 1e-9);
});

// Largest |y| from integrating y'' = M/EI twice (EI = 1), with y = 0 at x = 0 and x = pin
function integrateBeam(moment, length, pin, n = 40000) {
    const d = length / n, y = [0];
    let slope = 0;
    for (let i = 0; i < n; i++) { const m = moment((i + 0.5) * d); y.push(y[i] + slope*d + m*d*d/2); slope += m*d; }
    const tilt = y[Math.round(pin / d)] / pin;
    return Math.max(...[0, 1, 2, 3].map(k => y.reduce((max, v, i) => i % 4 === k ? Math.max(max, Math.abs(v - tilt*i*d)) : max, 0)));
}
runTest("bearings match integrating the beam numerically", () => {
    for (const a of [0.1, 0.3, 0.5, 0.8])
        near(bendBetweenBearings(1, 1, a, 1, 1), integrateBeam(x => x < a ? (1-a)*x : a*(1-x), 1, 1), 1e-3);
    for (const [s, a, l] of [[0.2, 0.5, 0.8], [1, 0.5, 0.5], [2, 0.1, 0.1]])  // the last bows most between the bearings
        near(bendOverhang(1, l, a, s, 1, 1), integrateBeam(x => x < s ? -a*x/s : Math.min(0, x - s - a), s + l, s), 1e-3);
});

runTest("bearings: 4x the clamped bend mid-span, and the clamped cantilever as the spacing goes to 0", () => {
    near(bendBetweenBearings(100, 1, 0.5, 70e9, 1e-9), 4 * bendBetween(100, 1, 0.5, 70e9, 1e-9), 1e-9);
    near(bendOverhang(100, 1, 0.7, 0, 70e9, 1e-9), bendCantilever(100, 1, 0.7, 70e9, 1e-9), 1e-9);
});
