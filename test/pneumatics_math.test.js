const assert = require("node:assert/strict");
const { equivalentVolume, cylinderForces, airPerCycle, simulate, summarize } = require("../src/js/math/pneumatics_math.js");

function runTest(name, fn) {
    try { fn(); console.log(`ok - ${name}`); }
    catch (error) { console.error(`not ok - ${name}`); throw error; }
}

const VIAIR = [0.6123, -0.01186, 1.23e-4, -4.37e-7];

// master's js/pneumatics.js simulate loop, page reads turned into arguments. fixed: swap master's air use
// (vol·P, vol = area·stroke·pressure/120) for the corrected one, to check the rest of the loop is unchanged.
function oldSimulate(coeffs, p0, trigger, cutoff, total_vol, cylinders, fixed) {
    const cyls = cylinders.map(c => ({
        c,
        vol: Math.PI*(c.bore/2)**2 * c.stroke * (c.ppush/120) + Math.PI*((c.bore/2)**2 - (c.rod/2)**2) * c.stroke * (c.ppull/120),
        period: c.period, start: c.start, end: c.end
    }));
    const dt = 1;
    var P = p0, comp_state = true, data = [];
    for (var t=0; t<=150; t+=dt) {
        data.push([t,P]);
        var VP_add = 0;
        if (P <= trigger) comp_state = true;
        if (P >= cutoff) comp_state = false;
        if (comp_state) VP_add += coeffs.map((val,i) => val * P**i).reduce((a,b) => a+b) * 12**3/60*14.7 * dt;
        cyls.forEach(({c,vol,period,start,end}) => {
            const use = fixed ? airPerCycle(c, P) : vol*P;
            if (t >= start && t <= end) {
                if (period >= dt && (t-start)%period < dt) VP_add -= use;
                else if (period < dt) VP_add -= use/period;
            }
        });
        P += VP_add/total_vol;
        P = Math.max(P, 0);
    }
    return data;
}

const cyl = (o) => ({bore: 1.5, rod: 0.625, stroke: 6, ppush: 60, ppull: 60, period: 3, start: 0, end: 150, ...o});
const cases = [
    {coeffs: VIAIR, p0: 120, trigger: 95, cutoff: 120, volume: 70, cyls: [cyl({}), cyl({bore: 0.75, rod: 0.25, period: 0.5, start: 20, end: 100})]},
    {coeffs: [0, 0, 0, 0], p0: 120, trigger: 95, cutoff: 120, volume: 35, cyls: [cyl({period: 2.5})]},
    {coeffs: [0.692, -0.003809, -3.916e-5, 3.865e-7], p0: 100, trigger: 95, cutoff: 120, volume: 105, cyls: [cyl({period: Infinity, start: 15}), cyl({ppull: 30, period: 4})]},
];

runTest("loop matches master's apart from the air-use fix", () => {
    for (const c of cases)
        assert.deepEqual(simulate(c), oldSimulate(c.coeffs, c.p0, c.trigger, c.cutoff, c.volume, c.cyls, true));
});

runTest("fix only lowers the curve (master under-counted air below 120 psig)", () => {
    for (const c of cases) {
        const now = simulate(c), old = oldSimulate(c.coeffs, c.p0, c.trigger, c.cutoff, c.volume, c.cyls, false);
        now.forEach(([, P], i) => assert.ok(P <= old[i][1] + 1e-9, `t=${i}: ${P} > ${old[i][1]}`));
    }
});

runTest("one cylinder, no compressor: drops area·stroke·60/V per cycle", () => {
    const c = cyl({rod: 0, period: 10});
    const data = simulate({coeffs: [0, 0, 0, 0], p0: 120, trigger: 0, cutoff: 200, volume: 100, cyls: [c]});
    const step = Math.PI*0.75**2*6*120/100;  // push + pull, both 60 psig
    assert.ok(Math.abs(data[1][1] - (120 - step)) < 1e-9);
    assert.ok(Math.abs(data[11][1] - (120 - 2*step)) < 1e-9);
    assert.equal(data[10][1], data[1][1]);
});

runTest("below working pressure a cycle only fills to tank pressure", () => {
    const c = cyl({rod: 0});
    assert.equal(airPerCycle(c, 30), Math.PI*0.75**2*6*60);
    assert.equal(airPerCycle(c, 90), Math.PI*0.75**2*6*120);
});

runTest("forces, volume, summary", () => {
    const f = cylinderForces({bore: 2, rod: 1, ppush: 60, ppull: 40});
    assert.ok(Math.abs(f.push - Math.PI*60) < 1e-12 && Math.abs(f.pull - Math.PI*0.75*40) < 1e-12);
    assert.equal(equivalentVolume([{vol: 35, qty: 2, press: 120}, {vol: 10, qty: 1, press: 60}]), 75);
    assert.deepEqual(summarize([[0, 120], [1, 80], [2, 50], [3, 70]], 60), {belowAt: 2, lowest: [2, 50]});
    assert.deepEqual(summarize([[0, 120], [1, 90]], 60), {belowAt: null, lowest: [1, 90]});
});
