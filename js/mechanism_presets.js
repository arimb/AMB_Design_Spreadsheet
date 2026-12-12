// Mechanism types for the calculator. Unit values match the <select> option values on the page.
const MechanismPresets = (() => {
    const DEG = 0.01745, INCH = 0.0254, RPM = 0.10472, FTS = 0.3048, LBS = 4.448, LB_MASS = 0.4535;
    const presets = {
        arm: {
            name: "Arm", icon: "🦾",
            blurb: "An arm that swings up around a pivot. Enter how far it has to rotate and how heavy it is. If it's spring- or gas-shock-assisted, enter the weight left over after that help.",
            radiusLabel: "Arm length", radiusHint: "From the pivot to the arm's center of mass (its balance point)",
            massLabel: "Arm weight", massHint: "Arm + what it carries. Spread-out weight counts for more; use the helper below",
            loadLabel: "Weight to lift", loadHint: "Arm + game piece weight, minus any counterbalance (springs, gas shocks)",
            target: { type: "pos", unitKind: "rot", value: 90, unit: DEG },
            defaults: { radius: 18, radiusUnit: INCH, mass: 12, massUnit: LB_MASS, load: 10, loadUnit: LBS }
        },
        elevator: {
            name: "Elevator", icon: "⬆️",
            blurb: "A carriage pulled straight up by a pulley, sprocket, or spool. Enter how far it travels and how heavy the carriage is.",
            radiusLabel: "Pulley / sprocket radius", radiusHint: "Radius of the pulley, sprocket, or spool that pulls the elevator",
            massLabel: "Carriage weight", massHint: "Everything that moves up and down",
            loadLabel: "Weight to lift", loadHint: "Carriage + game piece weight, minus any constant-force springs",
            target: { type: "pos", unitKind: "lin", value: 48, unit: INCH },
            defaults: { radius: 1, radiusUnit: INCH, mass: 15, massUnit: LB_MASS, load: 15, loadUnit: LBS }
        },
        flywheel: {
            name: "Flywheel / Shooter", icon: "🌀",
            blurb: "A wheel that needs to spin up to shooting speed. Enter the speed you want and how heavy the flywheel is. There's nothing to lift, so the load is just friction.",
            radiusLabel: "Flywheel radius", radiusHint: "Half the flywheel's diameter",
            massLabel: "Flywheel weight", massHint: "Counted as if all at the rim. A solid wheel counts as half its weight; use the helper below",
            loadLabel: "Friction drag", loadHint: "Leave at 0, or a small value for friction",
            target: { type: "vel", unitKind: "rot", value: 4000, unit: RPM },
            defaults: { radius: 2, radiusUnit: INCH, mass: 3, massUnit: LB_MASS, load: 0, loadUnit: LBS }
        },
        winch: {
            name: "Winch / Climber", icon: "🔗",
            blurb: "Pulls the whole robot up by winding a rope or strap around a spool. Voltage is set to 10 V because the battery sags by endgame.",
            radiusLabel: "Spool radius", radiusHint: "Radius of the drum the rope winds around",
            massLabel: "Robot weight", massHint: "The full robot with bumpers and battery",
            loadLabel: "Weight to lift", loadHint: "Robot + bumpers + battery (154 lb max)",
            target: { type: "pos", unitKind: "lin", value: 24, unit: INCH },
            defaults: { radius: 0.5, radiusUnit: INCH, mass: 154, massUnit: LB_MASS, load: 154, loadUnit: LBS, volt: 10 }
        },
        roller: {
            name: "Intake / Roller", icon: "🔄",
            blurb: "A roller that grabs game pieces. Enter the surface speed you want, usually faster than the robot drives.",
            radiusLabel: "Roller radius", radiusHint: "Half the roller's diameter, including any compliant wheels",
            massLabel: "Roller weight", massHint: "Everything that spins, counted as if at the surface; use the helper below",
            loadLabel: "Drag on the roller", loadHint: "Force the game piece pushes back with (small)",
            target: { type: "vel", unitKind: "lin", value: 15, unit: FTS },
            defaults: { radius: 1, radiusUnit: INCH, mass: 0.5, massUnit: LB_MASS, load: 1, loadUnit: LBS }
        },
        custom: {
            name: "Custom", icon: "⚙️",
            blurb: "Something else. The radius turns spinning into straight-line motion, the mass is treated as sitting at that radius, and the load force is pushing back at that radius.",
            radiusLabel: "Radius", radiusHint: "Distance from the axis of rotation to where the load acts",
            massLabel: "Mass", massHint: "Treated as a point mass at the radius",
            loadLabel: "Load Force", loadHint: "Steady force pushing back at the radius",
            target: { type: "pos", unitKind: "rot", value: 90, unit: DEG },
            defaults: { radius: 24, radiusUnit: INCH, mass: 10, massUnit: LB_MASS, load: 50, loadUnit: LBS }
        }
    };

    // "Help me work it out" calculators. The simulation treats the mechanism as a mass sitting at the radius
    // with a force pushing back at the radius, so every helper turns its inputs into
    //   load = torque about the axis / radius   and   mass = moment of inertia / radius².
    // fields: key -> [label, default, default unit]; the page input id is "h-" + key. compute() gets SI values.
    const G = 9.81;
    presets.arm.helper = {
        how: "Gravity torque = g × (arm weight × its center-of-mass distance + end weight × its distance), worst case when the arm is level. " +
            "Inertia = (shape factor × arm weight × CoM distance²) + end weight × its distance². Both are then divided by the arm length above (once for force, squared for mass).",
        fields: {
            massA: ["Arm weight", 5, LB_MASS], com: ["Pivot → arm's balance point", 12, INCH], armShape: ["Arm shape", 1.333],
            massB: ["End weight (claw + piece)", 5, LB_MASS], distB: ["Pivot → end weight", 24, INCH], assistPct: ["Counterbalance (%)", 0]
        },
        compute: v => ({
            load: G * (v.massA * v.com + v.massB * v.distB) * (1 - v.assistPct / 100) / v.r,
            mass: (v.armShape * v.massA * v.com ** 2 + v.massB * v.distB ** 2) / v.r ** 2
        })
    };
    presets.elevator.helper = {
        how: "Lifting straight up: load = (everything that moves + game piece) × g − spring help. Mass = everything that moves. " +
            "For cascade rigging, the carriage moves faster than the first stage: use the first stage's travel, and multiply the carriage weight by the speed-up for the load (and by its square for the mass).",
        fields: { massA: ["Moving weight", 12, LB_MASS], massB: ["Game piece weight", 3, LB_MASS], assist: ["Spring help", 0, LBS] },
        compute: v => ({ load: G * (v.massA + v.massB) - v.assist, mass: v.massA + v.massB })
    };
    presets.flywheel.helper = {
        how: "Inertia = shape factor × weight × radius² (½ for a solid disc, 1 for a thin ring). Dividing by radius² leaves effective mass = shape factor × weight. Friction is the load; keep it near 0.",
        fields: { massA: ["Spinning weight", 4, LB_MASS], wheelShape: ["Shape", 0.75] },
        compute: v => ({ mass: v.wheelShape * v.massA })
    };
    presets.winch.helper = {
        how: "The winch lifts the whole robot straight up: load = robot weight × g − any spring or gas-shock help. Mass = robot weight.",
        fields: { massA: ["Robot weight", 154, LB_MASS], assist: ["Spring help", 0, LBS] },
        compute: v => ({ load: G * v.massA - v.assist, mass: v.massA })
    };
    presets.roller.helper = {
        how: "Drag ≈ grip × squeeze: the roller has to slide or pull the game piece against the force it's squeezed with (grip about 1 for compliant wheels, 0.5 for hard rollers). " +
            "Effective mass = shape factor × roller weight (1 for a thin tube, ½ for a solid roller).",
        fields: { massA: ["Spinning weight", 0.5, LB_MASS], wheelShape: ["Shape", 1], squeeze: ["Squeeze on piece", 1.25, LBS], mu: ["Grip (friction μ)", 0.8] },
        compute: v => ({ load: v.mu * v.squeeze, mass: v.wheelShape * v.massA })
    };
    return presets;
})();

if (typeof window !== "undefined") {
    window.MechanismPresets = MechanismPresets;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = MechanismPresets;
}
