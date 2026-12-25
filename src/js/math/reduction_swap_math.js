// Reduction Swap math, also used by the Chain/Belt page. Lengths in inches, pitch diameters from teeth·pitch/π.

// Loop length, in links/teeth, of a belt or chain around two pulleys D apart
function beltLinks(pitch, t1, t2, D) {
    const d1 = t1 * pitch / Math.PI, d2 = t2 * pitch / Math.PI;
    const alpha = Math.acos(Math.min(1, Math.max(-1, (d2 - d1) / (2 * D) || 0)));  // clamp float error at the smallest D; equal pulleys at D = 0 give 0/0
    return (2 * Math.sqrt(Math.max(0, D ** 2 - ((d1 - d2) / 2) ** 2)) + d1 * alpha + d2 * (Math.PI - alpha)) / pitch;
}

// C-C distance for a loop of `links` links/teeth; NaN when it cannot reach around both pulleys
function beltCC(pitch, t1, t2, links) {
    if (!(pitch > 0 && t1 > 0 && t2 > 0 && links > 0)) return NaN;
    let lo = Math.abs(t2 - t1) * pitch / Math.PI / 2, hi = links * pitch / 2;
    if (!(beltLinks(pitch, t1, t2, lo) <= links)) return NaN;
    // loop length grows with D, so bisect
    for (let i = 0; i < 100; i++) {
        const mid = (lo + hi) / 2;
        if (mid === lo || mid === hi) return mid;  // no float left between them
        if (beltLinks(pitch, t1, t2, mid) < links) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
}

const SWAP_PARTS = [
    { key: "g", name: "Gears", pitch: null },        // 20 DP
    { key: "p3", name: "3mm Belt", pitch: 3 / 25.4 },
    { key: "p5", name: "5mm Belt", pitch: 5 / 25.4 },
    { key: "s25", name: "#25 Chain", pitch: 0.25 },
    { key: "s35", name: "#35 Chain", pitch: 0.375 },
];

// Belt pulleys or sprockets less than 2 pitches apart, whose teeth may hit (the Chain/Belt page warns at the same gap)
function teethMayHit(pitch, t1, t2, D) {
    return pitch !== null && D - (t1 + t2) * pitch / Math.PI / 2 < 2 * pitch;
}

// Every reduction near `ratio` (± ratioDev %) whose C-C is within ccDev of cc, closest C-C first.
// ranges: { g: {min, max}, p3: ..., } for the enabled part types. Rows: [type, input, output, ratio, cc, links].
// Wide ranges take seconds, so this yields after each input size to let the page pause it, and returns the rows at the end.
function* searchSwaps(cc, ccDev, ratio, ratioDev, ranges) {
    const minRatio = ratio * (1 - ratioDev / 100), maxRatio = ratio * (1 + ratioDev / 100);
    const options = [];
    for (const part of SWAP_PARTS) {
        const r = ranges[part.key];
        if (!r) continue;
        for (let A = r.min; A <= r.max; A++) {
            // 1e-9: keep ratios float error puts just outside the range (e.g. 10·1.1 = 11.000000000000002)
            const maxB = Math.min(Math.floor(A * maxRatio + 1e-9), r.max);
            for (let B = Math.max(Math.ceil(A * minRatio - 1e-9), r.min); B <= maxB; B++) {
                let D, links = "";
                if (part.pitch === null) D = (A + B) / 40;
                else {
                    links = Math.round(beltLinks(part.pitch, A, B, cc));
                    const touching = (A + B) * part.pitch / Math.PI / 2;
                    // loop length grows with D, so most misses show without solving for D (1e-6: leave close calls to the solver)
                    if (beltLinks(part.pitch, A, B, Math.max(touching, cc - ccDev)) > links + 1e-6 ||
                        beltLinks(part.pitch, A, B, cc + ccDev) < links - 1e-6) continue;
                    D = beltCC(part.pitch, A, B, links);
                    if (!(D > touching)) continue;  // pulleys would overlap
                }
                if (D >= cc - ccDev && D <= cc + ccDev)
                    options.push([part.name, A, B, B / A, D, links]);
            }
            yield;
        }
    }
    return options.sort((a, b) => Math.abs(a[4] - cc) - Math.abs(b[4] - cc));
}

// The same search in one go
function findSwaps(...args) {
    const search = searchSwaps(...args);
    let step;
    do step = search.next(); while (!step.done);
    return step.value;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { beltLinks, beltCC, teethMayHit, searchSwaps, findSwaps, SWAP_PARTS };
}
