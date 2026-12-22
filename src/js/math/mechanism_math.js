// Most motor torque (all motors, after the gearbox): stall torque, or less when the current limit is lower.
// state.currentLimit is total amps; leave it out for no limit.
function maxMotorTorque(state) {
    const limited = state.currentLimit > 0 ? state.Ts / (state.Is - state.If) * Math.max(0, state.currentLimit - state.If) : Infinity;
    return Math.min(state.Ts, limited);
}

function calculateMechanismValues(state, ratio) {
    const freeRotSpeed = state.wf / ratio / state.rotFUnit;
    const freeLinSpeed = state.wf / ratio * state.radius / state.linFUnit;
    const stallLoad = maxMotorTorque(state) * ratio / state.radius / state.stLoadUnit;
    const loadedRotSpeed = state.wf / ratio * (1 - (state.load * state.radius) / (state.Ts * ratio)) / state.rotLUnit;
    const loadedLinSpeed = state.wf / ratio * (1 - (state.load * state.radius) / (state.Ts * ratio)) * state.radius / state.linLUnit;
    const current = ((state.Is - state.If) / state.Ts * state.radius * state.load / ratio + state.If) / state.motorCount;
    const stallVoltage = state.radius * state.load / ratio / state.Ts * state.voltage;
    const efficiency = loadedLinSpeed * state.linLUnit * state.load / (current * state.motorCount * state.voltage);

    return [
        freeRotSpeed,
        freeLinSpeed,
        stallLoad,
        loadedRotSpeed,
        loadedLinSpeed,
        current,
        stallVoltage,
        efficiency
    ];
}

// The reverse of calculateMechanismValues: the gear ratio that gives `value` (in the field's display unit) for one
// details field. NaN when no ratio can (e.g. a loaded speed faster than the load allows). Stall load is in N here.
function solveMechanismRatio(state, key, value) {
    const { wf, Ts, If, Is, radius: r, load, motorCount: n, voltage } = state;
    const loaded = s => s > 0 ? wf / (2 * s) * (1 + Math.sqrt(1 - 4 * (r * load / Ts) * (s / wf))) : NaN;  // larger root, as the old page
    const ratio = {
        rot_f: () => wf / (value * state.rotFUnit),
        lin_f: () => wf * r / (value * state.linFUnit),
        st_load: () => value * r / maxMotorTorque(state),
        rot_l: () => loaded(value * state.rotLUnit),
        lin_l: () => loaded(value * state.linLUnit / r),
        current: () => (Is - If) / Ts * r * load / (value * n - If),
        st_volt: () => r * load * voltage / (Ts * value),
    }[key]();
    return value > 0 && ratio > 0 && isFinite(ratio) ? ratio : NaN;
}

function calculateMechanismGraphLimits(state) {
    return {
        min: 2 * state.load * state.radius / state.Ts,
        max: state.radius * state.load / state.Ts * (1 + Math.sqrt(state.Is / state.If))
    };
}

if (typeof window !== "undefined") {
    window.MechanismMath = { maxMotorTorque, calculateMechanismValues, solveMechanismRatio, calculateMechanismGraphLimits };
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { maxMotorTorque, calculateMechanismValues, solveMechanismRatio, calculateMechanismGraphLimits };
}