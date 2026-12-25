const assert = require("node:assert/strict");
const { beltLinks, beltCC, findSwaps, teethMayHit } = require("../src/js/math/reduction_swap_math.js");

function runTest(name, fn) {
    try { fn(); console.log(`ok - ${name}`); }
    catch (error) { console.error(`not ok - ${name}`); throw error; }
}

// master's js/reduction_swap.js search, kept as the reference for saved links
function oldBeltCC(pitch, pulley1, pulley2, approxD) {
    var diam1 = pulley1 * pitch / Math.PI, diam2 = pulley2 * pitch / Math.PI;
    var D = approxD, lastD = NaN, lastD2, alpha, L, current, last, target = NaN, dydx;
    do {
        alpha = Math.acos((diam2 - diam1) / (2*D));
        L = Math.sqrt(D**2 - (diam1/2 - diam2/2)**2);
        last = current;
        current = (2*L + diam1*alpha + diam2*(Math.PI-alpha))/pitch;
        lastD2 = lastD; lastD = D;
        target = Math.round(current);
        if (Number.isNaN(lastD2)) { D = D + pitch/10*Math.sign(target-current); }
        else { dydx = (current-last)/(lastD-lastD2); D = D - (current-target)/dydx; }
    } while (Math.abs(target - current) > 0.001);
    return [D, current];
}
function oldSearch(cc, ccDev, ratio, ratioDev, ranges) {
    const minR = ratio * (1 - ratioDev/100), maxR = ratio * (1 + ratioDev/100), out = [];
    const parts = [["g", "Gears", null, cc*40], ["p3", "3mm Belt", 3/25.4], ["p5", "5mm Belt", 5/25.4], ["s25", "#25 Chain", 0.25], ["s35", "#35 Chain", 0.375]];
    for (const [key, name, pitch, gearLim] of parts) {
        const r = ranges[key];
        if (!r) continue;
        const lim = pitch === null ? gearLim : cc*Math.PI/pitch;
        for (let A = r.min; A <= Math.min(r.max, lim); A++)
            for (let B = Math.max(Math.ceil(A*minR), r.min); B <= Math.min(Math.floor(A*maxR), r.max); B++) {
                const o = pitch === null ? [(A+B)/40, ""] : oldBeltCC(pitch, A, B, cc);
                if (o[0] >= cc-ccDev && o[0] <= cc+ccDev) out.push([name, A, B, B/A, o[0], o[1]]);
            }
    }
    return out.sort((a, b) => Math.abs(a[4]-cc) - Math.abs(b[4]-cc));
}

const DEFAULTS = { g: {min: 14, max: 84}, p3: {min: 18, max: 60}, p5: {min: 18, max: 60}, s25: {min: 16, max: 72}, s35: {min: 12, max: 60} };
const key = row => `${row[0]} ${row[1]}:${row[2]}`;

runTest("belt C-C solves the loop length", () => {
    const D = beltCC(0.25, 16, 32, 60);
    assert.ok(Math.abs(beltLinks(0.25, 16, 32, D) - 60) < 1e-9);
    assert.ok(Number.isNaN(beltCC(0.25, 16, 32, 10)));  // too short to reach around
    assert.ok(Number.isNaN(beltCC(0.25, 8, 8, 4)));  // equal sprockets, fewer links than teeth: master chain_belt froze here
});

// chain_belt's old secant solver (master), to show beltCC agrees on every reachable loop
function masterByLinks(pitch, t1, t2, target) {
    const diam1 = t1*pitch/Math.PI, diam2 = t2*pitch/Math.PI;
    let D = target*pitch/2, lastD, lastD2, alpha, L, current = NaN, last, dydx;
    do {
        lastD2 = lastD; lastD = D;
        if (Number.isNaN(current)) {}
        else if (Number.isNaN(last)) { D = D + pitch/10*Math.sign(target-current); }
        else { dydx = (current-last)/(lastD-lastD2); D = D - (current-target)/dydx; }
        alpha = Math.acos((diam2 - diam1) / (2*D));
        L = Math.sqrt(D**2 - (diam1/2 - diam2/2)**2);
        last = current;
        current = (2*L + diam1*alpha + diam2*(Math.PI-alpha))/pitch;
    } while (Math.abs(target - current) > 0.001);
    return D;
}

runTest("belt C-C matches chain_belt's old solver within 0.01 in where the loop fits", () => {
    let worst = 0;
    for (const pitch of [0.25, 0.375, 3/25.4, 5/25.4]) for (let t1 = 8; t1 <= 80; t1 += 6) for (let t2 = t1 + 1; t2 <= 80; t2 += 7) {
        const Lmin = beltLinks(pitch, t1, t2, Math.abs(t2 - t1)*pitch/Math.PI/2);
        for (let links = Math.ceil(Lmin) + 1; links < Lmin + 150; links += 5)
            worst = Math.max(worst, Math.abs(beltCC(pitch, t1, t2, links) - masterByLinks(pitch, t1, t2, links)));
    }
    assert.ok(worst < 0.01, `worst ${worst}`);
});

const PITCH = { "3mm Belt": 3/25.4, "5mm Belt": 5/25.4, "#25 Chain": 0.25, "#35 Chain": 0.375 };
const overlaps = row => row[5] !== "" && row[4] <= (row[1] + row[2]) * PITCH[row[0]] / Math.PI / 2;
// master skipped input pulleys wider than the C-C
const masterSkipped = (row, cc) => row[5] !== "" && row[1] > cc * Math.PI / PITCH[row[0]];

runTest("reductions match master's search, less overlapping pulleys", () => {
    for (const [cc, dev, ratio, rdev] of [[3, 0.01, 2, 5], [2.5, 0.02, 3, 5], [4, 0.01, 1.5, 2], [5, 0.05, 1, 5], [3.2, 0.03, 4.5, 3]]) {
        const a = findSwaps(cc, dev, ratio, rdev, DEFAULTS).filter(r => !masterSkipped(r, cc)), b = oldSearch(cc, dev, ratio, rdev, DEFAULTS).filter(r => !overlaps(r));
        // same rows; order may differ where master's looser solve moved C-C by ~1e-4 in
        assert.deepEqual(a.map(key).sort(), b.map(key).sort(), `cc ${cc} ratio ${ratio}`);
        const old = new Map(b.map(r => [key(r), r]));
        for (const row of a) {
            const o = old.get(key(row));
            assert.ok(Math.abs(row[4] - o[4]) < 1e-3, key(row));
            assert.equal(row[5], o[5] === "" ? "" : Math.round(o[5]), key(row));
        }
    }
});

runTest("overdrive keeps pulleys wider than the C-C (master dropped them)", () => {
    const rows = findSwaps(2, 0.01, 0.5, 5, { p3: {min: 18, max: 60} }).map(key);
    assert.ok(rows.some(k => /3mm Belt (5[4-9]|60):/.test(k)), rows.join(", "));
});

runTest("an exact ratio is not lost to float error", () => {
    // 10 · 1.1 = 11.000000000000002, which master's floor/ceil dropped
    const rows = findSwaps(21/40, 0.001, 1.1, 0, { g: {min: 10, max: 11} }).map(key);
    assert.deepEqual(rows, ["Gears 10:11"]);
});

runTest("pulleys that would overlap are not listed", () => {
    for (const row of findSwaps(2, 0.5, 3, 5, { s35: {min: 12, max: 120} }))
        assert.ok(row[4] > (row[1] + row[2]) * 0.375 / Math.PI / 2, key(row));
});

runTest("a part that already fits at the current C-C is listed there (master moved it by pitch/10)", () => {
    const cc = beltCC(0.25, 18, 36, 60);  // #25 18:36, 60 links
    const rows = findSwaps(cc, 0.01, 1.5, 5, { s25: {min: 16, max: 72} });
    const row = rows.find(r => r[1] === 32 && r[2] === 50);
    assert.ok(row && Math.abs(row[4] - cc) < 1e-6 && row[5] === 74, JSON.stringify(row));
});

runTest("teeth may hit under 2 pitches of clearance, never for gears", () => {
    const touching = 40 * 0.25 / Math.PI / 2;
    assert.equal(teethMayHit(0.25, 20, 20, touching + 0.49), true);
    assert.equal(teethMayHit(0.25, 20, 20, touching + 0.51), false);
    assert.equal(teethMayHit(null, 20, 20, 1), false);
});
