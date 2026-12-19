// Pneumatics: the robot's stored air as one pressure over a match. Pressures in psig, lengths in inches,
// volumes in in³, forces in lbf, times in seconds.
const MATCH_TIME = 150;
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

// Air one extend + retract takes from the tanks, in psi·in³: each side fills from atmospheric to its working
// pressure, or only to the tank pressure P when the tanks are lower than that.
function airPerCycle({bore, rod, stroke, ppush, ppull}, P) {
    return area(bore)*stroke*Math.min(ppush, P) + (area(bore) - area(rod))*stroke*Math.min(ppull, P);
}

// Compressor flow (CFM of free air) at pressure P from its curve coefficients [c0, c1, c2, c3]
const compressorCfm = (coeffs, P) => coeffs.reduce((sum, c, i) => sum + c*P**i, 0);

// Pressure every second of the match. cyls: [{bore, rod, stroke, ppush, ppull, period, start, end}];
// period Infinity fires once at start. The compressor runs below trigger until it reaches cutoff.
// Returns [[t, P], ...] for t = 0..150.
function simulate({coeffs, p0, trigger, cutoff, volume, cyls}) {
    const dt = 1, data = [];
    let P = p0, compressorOn = true;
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
        P = Math.max(P + added/volume, 0);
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
    module.exports = {equivalentVolume, cylinderForces, airPerCycle, compressorCfm, simulate, summarize, MATCH_TIME, P_REF};
