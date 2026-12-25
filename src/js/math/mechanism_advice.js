// Plain-language advice for the mechanism calculator: ratio sweep, recommendation, and checks.
const AdviceSim = (typeof module !== "undefined" && module.exports) ? require("./startup_math.js") : window.StartupMath;

const MAX_TIME_CAP = 30;  // s
const RECOMMEND_TOLERANCE = 1.10;  // ratios within 10% of the fastest time

function sweepRatios(p, minRatio, maxRatio, steps = 40) {
    const out = [];
    for (let i = 0; i <= steps; i++) {
        const ratio = minRatio * Math.pow(maxRatio / minRatio, i / steps);
        out.push({ ratio, time: AdviceSim.timeToTarget(AdviceSim.simulateMechanism(p, ratio), p) });
    }
    return out;
}

// Pick a simulation length long enough for the graph to show the fastest ratio and its neighbours.
function autoMaxTime(p, minRatio, maxRatio) {
    for (let tmax = 1; tmax <= MAX_TIME_CAP; tmax *= 2) {
        const fastest = Math.min(...sweepRatios({ ...p, tmax }, minRatio, maxRatio, 20).map(s => s.time));
        if (Number.isFinite(fastest))
            return Math.min(MAX_TIME_CAP, Math.max(1, 3 * fastest));
    }
    return MAX_TIME_CAP;
}

function holdCheck(stallLoad, load) {
    const margin = load > 0 ? stallLoad / load : Infinity;
    if (margin >= 1.5)
        return { level: "ok", text: Number.isFinite(margin)
            ? `Can move the load easily (the motors could push ${margin.toFixed(1)}× it)`
            : "Nothing to push against, so the load is no problem" };
    if (margin >= 1)
        return { level: "warn", text: `Barely moves the load (the motors could only push ${margin.toFixed(1)}× it). Try a bigger ratio or more motors` };
    return { level: "bad", text: "Won't move the load. Try a bigger ratio or more motors" };
}

// An intake with no squeeze entered has no load to compare with, so its push (N) is held against rules of thumb:
// under 1 lb it may not beat its own bearing and belt friction, under 5 lb a game piece easily stalls it.
const LB = 4.448;
function pushCheck(push, shown) {
    if (push < LB) return { level: "bad", text: `Can only push with ${shown}, too weak to count on overcoming friction. Try a bigger ratio or more motors` };
    if (push < 5 * LB) return { level: "warn", text: `Can only push with ${shown}, so a game piece could easily stall it. Try a bigger ratio or more motors` };
    return { level: "ok", text: `Can push with up to ${shown} before it stalls` };
}

function currentCheck(steadyAmpsPerMotor, limitPerMotor) {
    const a = steadyAmpsPerMotor.toFixed(0);
    if (!isFinite(limitPerMotor)) return { level: "ok", text: `Draws about ${a} A per motor while moving (no current limit)` };
    if (steadyAmpsPerMotor <= limitPerMotor)
        return { level: "ok", text: `Draws about ${a} A per motor while moving, under your ${limitPerMotor} A limit` };
    return { level: "warn", text: `Draws about ${a} A per motor while moving, over your ${limitPerMotor} A limit, so the limit will slow it down` };
}

function recommendRange(sweep, holdOkFn) {
    const ok = sweep.filter(s => Number.isFinite(s.time) && holdOkFn(s.ratio));
    if (!ok.length)
        return null;
    const best = ok.reduce((b, s) => s.time < b.time ? s : b);
    const band = ok.filter(s => s.time <= best.time * RECOMMEND_TOLERANCE).map(s => s.ratio);
    return { best: best.ratio, min: Math.min(...band), max: Math.max(...band) };
}

// Ratio at which the loaded output speed equals target (rad/s) using a fraction of the voltage.
// Speed = frac·wf/N · (1 − τL/(frac·Ts·N)); of the two roots take the larger N (the efficient side). null if unreachable.
function ratioForSpeed(wf, Ts, loadTorque, target, frac = 1) {
    const a = frac * wf, b = loadTorque / (frac * Ts), disc = a * a - 4 * target * a * b;
    return disc < 0 || !(target > 0) ? null : (a + Math.sqrt(disc)) / (2 * target);
}

if (typeof window !== "undefined") {
    window.MechanismAdvice = { sweepRatios, autoMaxTime, holdCheck, pushCheck, currentCheck, recommendRange, ratioForSpeed };
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { sweepRatios, autoMaxTime, holdCheck, pushCheck, currentCheck, recommendRange, ratioForSpeed };
}
