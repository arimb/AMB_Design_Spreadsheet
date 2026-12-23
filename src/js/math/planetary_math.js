// Planetary gearboxes from ref/planetaries.json. Ratings are Nm at the output of the stage; null means the output shaft fails first.
const DEFAULT_ILIM = 100;  // A, when no current limit is given
const stageRatio = s => Array.isArray(s.ratio) ? s.ratio[0] / s.ratio[1] : s.ratio;

// Motor torque (Nm) at a current limit; the motor can't draw more than its stall current. spec: a row of ref/motors.json
function motorTorque([, stallTorque, freeCurrent, stallCurrent], ilim) {
    const I = Math.min(Number.isNaN(ilim) ? DEFAULT_ILIM : ilim, stallCurrent);
    return stallTorque * (I - freeCurrent) / (stallCurrent - freeCurrent);
}

// Every gearbox the type can make: {ratio, stages from the motor outward, and for fixed gearboxes version and rating}.
// avoid: the manufacturer advises against it (two of the type's avoidTwo stage)
function allStacks(type) {
    if (type.fixed) return type.fixed.map(f => ({
        ratio: f.stages.reduce((a, b) => a * b), stages: f.stages.map(r => ({label: r + ":1", ratio: r})), version: f.version, rating: f.rating
    }));
    // Weakest stage nearest the motor, where the torque is lowest; between equals, the highest reduction
    const strength = s => s.rating ?? Infinity;
    const order = type.stages.map(s => ({...s, ratio: stageRatio(s)}))
        .sort((a, b) => strength(a) === strength(b) ? b.ratio - a.ratio : strength(a) - strength(b));
    const list = [];
    const add = (stages, from, ratio) => {
        if (stages.length) list.push({ratio, stages, avoid: stages.filter(s => s.label === type.avoidTwo).length > 1});
        if (stages.length < type.max)
            for (let i = from; i < order.length; i++) add([...stages, order[i]], i, ratio * order[i].ratio);
    };
    add([], 0, 1);
    return list;
}

// Gearboxes within 0.66 to 1.5 times the desired ratio, closest first, then the ones not to avoid, then fewest stages
function findStacks(type, desired) {
    if (!(desired > 0)) return [];
    const off = s => Math.abs(Math.log(s.ratio / desired));
    return allStacks(type).filter(s => s.ratio > 0.66 * desired && s.ratio < 1.5 * desired)
        .sort((a, b) => Math.abs(off(a) - off(b)) > 1e-9 ? off(a) - off(b) : !!a.avoid - !!b.avoid || a.stages.length - b.stages.length);
}

// How many times the motor's torque (Nm) the gearbox can take, and the part that fails first. Losses are ignored.
function loadMargin(type, stack, torque) {
    if (stack.rating) return {margin: stack.rating / (torque * stack.ratio), weak: "gearbox"};
    const parts = [];
    let T = torque;
    for (const s of stack.stages) {
        T *= s.ratio;
        if (s.rating) parts.push({margin: s.rating / T, weak: s.label});
    }
    if (type.output) parts.push({margin: type.output / T, weak: "output"});
    return parts.reduce((a, b) => b.margin < a.margin ? b : a);
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { DEFAULT_ILIM, motorTorque, allStacks, findStacks, loadMargin };
}
