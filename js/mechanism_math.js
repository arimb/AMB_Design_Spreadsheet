function calculateMechanismValues(state, ratio) {
    const freeRotSpeed = state.wf / ratio / state.rotFUnit;
    const freeLinSpeed = state.wf / ratio * state.radius / state.linFUnit;
    const stallLoad = state.Ts * ratio / state.radius / state.stLoadUnit;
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

function calculateMechanismGraphLimits(state) {
    return {
        min: 2 * state.load * state.radius / state.Ts,
        max: state.radius * state.load / state.Ts * (1 + Math.sqrt(state.Is / state.If))
    };
}

if (typeof window !== "undefined") {
    window.MechanismMath = { calculateMechanismValues, calculateMechanismGraphLimits };
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { calculateMechanismValues, calculateMechanismGraphLimits };
}