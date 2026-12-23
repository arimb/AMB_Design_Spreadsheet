// Friction of [nut][screw], [dry, lubricated] (middle of the ranges in Shigley table 8-5, which has no brass on bronze)
const FRICTION = {
    "Steel": {"Steel": [0.2, 0.14], "Bronze": [0.1, 0.1]},
    "Bronze": {"Steel": [0.19, 0.13], "Bronze": [0.05, 0.05]},
    "Brass": {"Steel": [0.17, 0.12], "Bronze": null},
    "Cast Iron": {"Steel": [0.2, 0.14], "Bronze": [0.07, 0.07]}
};
// Young's modulus (Pa), density (kg/m³), yield strength (Pa; low on purpose, since the exact alloy is unknown)
const SCREW_MATERIALS = {
    "Steel": {E: 206e9, density: 7840, Sy: 250e6},
    "Bronze": {E: 110e9, density: 8800, Sy: 125e6}
};
// K: buckles like a screw K times as long held in bearings. c: first bending vibration of the held screw.
const END_SUPPORTS = {
    bearings: {K: 1, c: 9.87},
    mixed: {K: 0.7, c: 15.42},
    solid: {K: 0.5, c: 22.37},
    free: {K: 2, c: 3.52}
};

// SI units. raise and lower are torque per newton of load; raise is NaN when friction stops the screw from raising at all.
// Returns null when the screw can't exist.
function screwProps(d, p, starts, angleDeg, mu) {
    if (!(d > p && p > 0 && starts > 0 && angleDeg >= 0 && angleDeg < 180)) return null;
    const lead = starts * p, dm = d - p/2, cos = Math.cos(angleDeg/2 * Math.PI/180), turn = Math.PI * dm;
    const grip = turn*cos - mu*lead;
    const raise = grip > 0 ? dm/2 * (turn*mu + lead*cos) / grip : NaN;
    return {
        lead, raise, lower: dm/2 * (turn*mu - lead*cos) / (turn*cos + mu*lead),
        eff: lead / (2*Math.PI*raise), radius: lead / (2*Math.PI), backdrivable: lead*cos > turn*mu
    };
}

// Load (N) from any one of: force, raise/lower torque (N m), or that torque as a load at the equivalent radius (N)
function solveForce(s, given, value) {
    switch (given) {
        case "force": return value;
        case "traise": return value / s.raise;
        case "tlower": return value / s.lower;
        case "lraise": return value * s.radius / s.raise;
        case "llower": return value * s.radius / s.lower;
    }
    return NaN;
}

// Load (N) that buckles a screw of root diameter dr: Euler when slender, Johnson (which includes yielding) when short
function bucklingLoad(dr, L, ends, material) {
    const {E, Sy} = SCREW_MATERIALS[material], slender = END_SUPPORTS[ends].K * L / (dr/4), A = Math.PI/4 * dr**2;
    return slender > Math.sqrt(2*Math.PI**2 * E/Sy)
        ? Math.PI**2 * E * A / slender**2
        : A * (Sy - (Sy*slender / (2*Math.PI))**2 / E);
}

// Speed (rad/s) at which the screw whips
function whipSpeed(dr, L, ends, material) {
    const {E, density} = SCREW_MATERIALS[material];
    return END_SUPPORTS[ends].c / L**2 * dr/4 * Math.sqrt(E / density);
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { FRICTION, SCREW_MATERIALS, END_SUPPORTS, screwProps, solveForce, bucklingLoad, whipSpeed };
}
