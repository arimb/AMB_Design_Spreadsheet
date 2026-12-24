// Pneumatics: the robot's stored air as one pressure over a match. Pressures in psig, lengths in inches,
// volumes in in³, forces in lbf, times in seconds.
const MATCH_TIME = 160;       // 2026: 20 s auto + 2:20 teleop
const P_REF = 120;          // tank sizes are compared as if all tanks were at this pressure
const P_ATM = 14.7;         // compressor flow is free air (CFM at atmospheric pressure)

const area = d => Math.PI*(d/2)**2;

// Storage as one tank at 120 psig: Σ volume·quantity·pressure/120. tanks: [{vol, qty, press}]
function equivalentVolume(tanks) {
    return tanks.reduce((sum, {vol, qty, press}) => sum + vol*qty*press, 0) / P_REF;
}

function cylinderForces({bore, rod, ppush, ppull}) {
    return {push: area(bore)*ppush, pull: (area(bore) - area(rod))*ppull};
}

// Air one extend + retract takes from the tanks, in psi·in³: each side fills to its working pressure, or only to the
// tank pressure P when the tanks are lower than that. It starts with almost no volume (the last stroke pushed its air
// out), so the tanks also supply the atmospheric pressure's worth that a gauge doesn't show.
function airPerCycle({bore, rod, stroke, ppush, ppull}, P) {
    return area(bore)*stroke*(Math.min(ppush, P) + P_ATM) + (area(bore) - area(rod))*stroke*(Math.min(ppull, P) + P_ATM);
}

// Compressor flow (CFM of free air) at pressure P from its curve coefficients [c0, c1, c2, c3]
const compressorCfm = (coeffs, P) => coeffs.reduce((sum, c, i) => sum + c*P**i, 0);

// Pressure after adding air (psi·in³, negative = used) to tanks at pressure P. A tank rated below P sits full at its
// rating behind a regulator, so it only supplies or takes air once the pressure is down to that rating.
function addAir(tanks, P, air) {
    while (air < 0 && P > 0) {
        const V = tanks.reduce((sum, t) => t.press >= P ? sum + t.vol*t.qty : sum, 0);
        const next = Math.max(0, ...tanks.map(t => t.press).filter(press => press < P));
        if (-air < V*(P - next)) return P + air/V;
        air += V*(P - next);
        P = next;
    }
    while (air > 0) {
        const open = tanks.filter(t => t.press > P);
        if (!open.length) break;  // every tank is full
        const V = open.reduce((sum, t) => sum + t.vol*t.qty, 0), next = Math.min(...open.map(t => t.press));
        if (air < V*(next - P)) return P + air/V;
        air -= V*(next - P);
        P = next;
    }
    return P;
}

// Pressure every second of the match. tanks: [{vol, qty, press}]; cyls: [{bore, rod, stroke, ppush, ppull, period, start, end}];
// period Infinity fires once at start. The compressor runs below trigger until it reaches cutoff.
// Returns [[t, P], ...] for t = 0..MATCH_TIME.
function simulate({coeffs, p0, trigger, cutoff, tanks, cyls}) {
    const dt = 1, data = [];
    // tanks rated 120 or more never limit the system; lower ones do if there is nothing above them
    tanks = tanks.filter(t => t.vol*t.qty > 0 && t.press > 0).map(t => t.press >= P_REF ? {...t, press: Infinity} : t);
    let P = tanks.length ? Math.min(p0, Math.max(...tanks.map(t => t.press))) : p0, compressorOn = true;
    for (let t = 0; t <= MATCH_TIME; t += dt) {
        data.push([t, P]);
        let added = 0;
        if (P <= trigger) compressorOn = true;
        if (P >= cutoff) compressorOn = false;
        if (compressorOn) added += compressorCfm(coeffs, P) * 12**3/60*P_ATM*dt;  // CFM -> in³/s, in master's order (same rounding)
        for (const cyl of cyls) {
            const {period, start, end} = cyl;
            if (!(t >= start && t <= end)) continue;
            if (period >= dt && (t - start) % period < dt) added -= airPerCycle(cyl, P);
            else if (period < dt) added -= airPerCycle(cyl, P)/period*dt;
        }
        P = addAir(tanks, P, added);
    }
    return data;
}

// First time the pressure is below p, or null; and the lowest point [t, P].
function summarize(data, p) {
    const below = data.find(([, P]) => P < p);
    const lowest = data.reduce((low, point) => point[1] < low[1] ? point : low);
    return {belowAt: below ? below[0] : null, lowest};
}

if (typeof module !== "undefined")
    module.exports = {equivalentVolume, cylinderForces, airPerCycle, addAir, compressorCfm, simulate, summarize, MATCH_TIME, P_REF};
