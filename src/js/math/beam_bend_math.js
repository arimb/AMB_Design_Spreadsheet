// Section properties from dimensions in mm: area A (mm²), 2nd moment I (mm⁴), torsional constant J (mm⁴).
// Returns null when the shape can't exist (no size, or a wall thicker than half the tube).
function sectionProps(type, {hex, od, width: w, height: h, thick: t}) {
    switch (type) {
        case "Hex":  // size across flats
            return hex > 0 ? {A: Math.sqrt(3)/2 * hex**2, I: 0.0601 * hex**4, J: 0.1154 * hex**4} : null;
        case "Round":
            return od > 0 ? {A: Math.PI/4 * od**2, I: Math.PI/64 * od**4, J: Math.PI/32 * od**4} : null;
        case "Round Tube": {
            if (!(t > 0 && 2*t <= od)) return null;
            const id = od - 2*t;
            return {A: Math.PI/4 * (od**2 - id**2), I: Math.PI/64 * (od**4 - id**4), J: Math.PI/32 * (od**4 - id**4)};
        }
        case "Rectangle": {
            if (!(w > 0 && h > 0)) return null;
            const a = Math.max(w, h), b = Math.min(w, h);
            return {A: w*h, I: w * h**3 / 12, J: a * b**3 / 3 - 0.21 * b**4 + 0.0175 * b**8 / a**4};
        }
        case "Rectangular Tube": {
            if (!(t > 0 && 2*t < Math.min(w, h))) return null;
            const wi = w - 2*t, hi = h - 2*t;
            // J: closed thin wall (Bredt), along the middle of the wall
            return {A: w*h - wi*hi, I: (w * h**3 - wi * hi**3) / 12, J: 2*t * (w-t)**2 * (h-t)**2 / (w + h - 2*t)};
        }
    }
    return null;
}

// Largest deflection (m) in SI units. Both ends clamped, force F at a from either end:
function bendBetween(F, l, a, E, I) {
    if (2*a > l) a = l - a;
    return 2*F * a**2 * (l-a)**3 / (3*E*I * (2*a - 3*l)**2);
}
// One end clamped, force F at a from it; the free end moves most:
function bendCantilever(F, l, a, E, I) {
    return F * a**2 * (3*l - a) / (6*E*I);
}
// A bearing at each end (the ends can tilt), force F at a from either one:
function bendBetweenBearings(F, l, a, E, I) {
    a = Math.min(a, l - a);
    return F*a * (l**2 - a**2)**1.5 / (9*Math.sqrt(3) * E*I*l);
}
// Two bearings s apart, the beam reaching l past the outer one, force F at a from it. The free end moves most,
// unless the bearings are far apart and the bow between them is bigger:
function bendOverhang(F, l, a, s, E, I) {
    const end = F*a**2 * (s + a) / (3*E*I) + (l - a) * F*a * (2*s + 3*a) / (6*E*I);
    return Math.max(end, F*a * s**2 / (9*Math.sqrt(3) * E*I));
}
// Twist (degrees) of the free end under torque T:
function twistAngle(T, l, G, J) {
    return T*l / (G*J) * 180/Math.PI;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { sectionProps, bendBetween, bendCantilever, bendBetweenBearings, bendOverhang, twistAngle };
}
