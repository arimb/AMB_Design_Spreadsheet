// Mechanism types for the calculator. Unit values match the <select> option values on the page.
const MechanismPresets = (() => {
    const DEG = 0.01745, INCH = 0.0254, RPM = 0.10472, FTS = 0.3048, LBS = 4.448, LB_MASS = 0.4535;
    const presets = {
        arm: {
            name: "Arm", icon: "🦾",
            blurb: "An arm that swings up around a pivot. Enter how far it has to rotate and how heavy it is. If springs or a gas shock help lift it, enter the full weight and put their upward force in Counterbalance.",
            radiusLabel: "Arm length", radiusHint: "From the pivot to the arm's center of mass (its balance point)",
            massLabel: "Arm weight", massHint: "Arm + what it carries. Spread-out weight counts for more; use the helper below",
            loadLabel: "Weight to lift", loadHint: "Arm + game piece weight, minus any counterbalance (springs, gas shocks)",
            target: { type: "pos", unitKind: "rot", value: 90, unit: DEG },
            defaults: { radius: 18, radiusUnit: INCH, mass: 12, massUnit: LB_MASS, load: 10, loadUnit: LBS, eff: 80 }
        },
        elevator: {
            name: "Elevator", icon: "⬆️",
            blurb: "A carriage pulled straight up by a pulley, sprocket, or spool. Enter how far it travels and how heavy the carriage is.",
            radiusLabel: "Pulley / sprocket radius", radiusHint: "Radius of the pulley, sprocket, or spool that pulls the elevator",
            massLabel: "Carriage weight", massHint: "Everything that moves up and down",
            loadLabel: "Weight to lift", loadHint: "Carriage + game piece weight, minus any constant-force springs",
            target: { type: "pos", unitKind: "lin", value: 48, unit: INCH },
            defaults: { radius: 1, radiusUnit: INCH, mass: 15, massUnit: LB_MASS, load: 15, loadUnit: LBS, eff: 80 }
        },
        flywheel: {
            name: "Flywheel / Shooter", icon: "🌀",
            blurb: "A wheel that needs to spin up to shooting speed. Enter the speed you want and how heavy the flywheel is. Air drag and bearing friction aren't counted, so a real one spins up a bit slower and needs some spare speed, more so for big, fast or spoked wheels.",
            radiusLabel: "Flywheel radius", radiusHint: "Half the flywheel's diameter",
            massLabel: "Flywheel weight", massHint: "Counted as if all at the rim. A solid wheel counts as half its weight; use the helper below",
            loadLabel: "Friction drag", loadHint: "Leave at 0, or a small value for friction",
            target: { type: "vel", unitKind: "rot", value: 4000, unit: RPM },
            defaults: { radius: 2, radiusUnit: INCH, mass: 3, massUnit: LB_MASS, load: 0, loadUnit: LBS, eff: 90 }
        },
        winch: {
            name: "Winch / Climber", icon: "🔗",
            blurb: "Pulls the whole robot up by winding a rope or strap around a spool. Voltage is set to 10 V because the battery sags by endgame.",
            radiusLabel: "Spool radius", radiusHint: "Radius of the drum the rope winds around",
            massLabel: "Robot weight", massHint: "The full robot with bumpers and battery",
            loadLabel: "Weight to lift", loadHint: "Robot + bumpers + battery (154 lb max)",
            target: { type: "pos", unitKind: "lin", value: 24, unit: INCH },
            defaults: { radius: 0.5, radiusUnit: INCH, mass: 154, massUnit: LB_MASS, load: 154, loadUnit: LBS, volt: 10, eff: 80 }
        },
        roller: {
            name: "Intake / Roller", icon: "🔄",
            blurb: "A roller that grabs game pieces. Enter its size and the surface speed you want, usually faster than the robot drives.",
            radiusLabel: "Roller radius", radiusHint: "Half the roller's diameter, including any compliant wheels",
            massLabel: "Roller weight", massHint: "Everything that spins, counted as if at the surface; use the helper below",
            loadLabel: "Drag on the roller", loadHint: "Force the game piece pushes back with (small)",
            target: { type: "vel", unitKind: "lin", value: 15, unit: FTS },
            defaults: { radius: 1, radiusUnit: INCH, mass: 0, massUnit: LB_MASS, load: 0, loadUnit: LBS, eff: 90 }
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

    // Mechanism-specific inputs. The simulation treats every mechanism as a mass sitting at a radius with a
    // force pushing back at that radius, so each helper turns real measurements into
    //   radius,   load = torque about the axis / radius,   mass = moment of inertia / radius².
    // fields: key -> [label, default, default unit, visible(v)?]; page input id is "h-" + key.
    // Optional inputs (counterbalance, inertia wheel) default to blank, which counts as 0 (hint "0").
    // compute() and visible() get SI values (m, kg, N, kg·m²).
    const G = 9.81, LB_IN2 = 0.0002926;  // lb·in² in kg·m², matching the page option
    presets.arm.helper = {
        how: "Treated as a uniform rod with a weight on the end. Gravity torque (worst case, arm level) = g × (arm weight × length/2 + end weight × length) − counterbalance (upward force at the end) × length. " +
            "Inertia = arm weight × length²/3 + end weight × length². Both are referred to the end of the arm.",
        fields: {
            massA: ["Arm weight", 4, LB_MASS], len: ["Arm length (pivot to end)", 24, INCH],
            massB: ["End weight (claw + piece)", 5, LB_MASS], assist: ["Counterbalance at the end", "", LBS]
        },
        compute: v => ({ radius: v.len, load: G * (v.massA / 2 + v.massB) - v.assist, mass: v.massA / 3 + v.massB })
    };
    const cascade = v => Math.round(v.stages) > 1 && +v.rig === 1;
    presets.elevator.helper = {
        how: "Single stage or continuous rigging: the carriage moves with the rope, and at worst the motor lifts every moving stage at once. " +
            "Cascade: stage i of n moves i/n as fast as the carriage, so the rope pulls harder but the carriage moves n× faster than the rope. " +
            "Counterbalance (constant-force springs) is subtracted from the weight.",
        fields: {
            r: ["Pulley / sprocket radius", 1, INCH], stages: ["Stages (counting the carriage)", 2],
            rig: ["Rigging", 1, undefined, v => Math.round(v.stages) > 1], massB: ["Weight of each extra stage", 4, LB_MASS, v => Math.round(v.stages) > 1],
            massA: ["Carriage weight (+ game piece)", 10, LB_MASS], assist: ["Counterbalance force", "", LBS]
        },
        compute: v => {
            const n = Math.max(1, Math.round(v.stages));
            if (!cascade(v))
                return { radius: v.r, mass: v.massA + (n - 1) * v.massB, load: G * (v.massA + (n - 1) * v.massB) - v.assist };
            // everything referred to the carriage, which moves n× the rope
            let m = v.massA, w = v.massA;
            for (let i = 1; i < n; i++) { m += v.massB * (i / n) ** 2; w += v.massB * i / n; }
            return { radius: n * v.r, mass: m, load: G * w - v.assist };
        }
    };
    presets.flywheel.helper = {
        how: "Treated as a solid disc (weight spread evenly out to the rim): inertia = ½ × weight × radius². " +
            "An inertia wheel geared to the flywheel adds its inertia × (its turns per flywheel turn)².",
        fields: {
            r: ["Flywheel radius", 2, INCH], massA: ["Flywheel weight", 3, LB_MASS],
            iMoi: ["Inertia wheel MoI", "", LB_IN2], iRatio: ["Inertia wheel speed ÷ flywheel", 1]
        },
        compute: v => ({ radius: v.r, load: 0, mass: (v.massA * v.r ** 2 / 2 + v.iMoi * v.iRatio ** 2) / v.r ** 2 })
    };
    presets.winch.helper = {
        how: "Lifts the whole robot straight up: load = robot weight × g − any spring or gas-shock help. Mass = robot weight.",
        fields: { r: ["Spool radius", 0.5, INCH], massA: ["Robot weight", 154, LB_MASS], assist: ["Spring / gas shock help", "", LBS] },
        compute: v => ({ radius: v.r, load: G * v.massA - v.assist, mass: v.massA })
    };
    presets.roller.helper = {
        how: "The ratio puts your target speed at 80% of the roller's free speed. To check it with a game piece in it, enter the squeeze under Advanced: drag ≈ grip × squeeze, as the roller has to drag the game piece against the force it's squeezed with (grip about 1 for compliant wheels, 0.5 for hard rollers).",
        fields: {
            r: ["Roller radius", 1, INCH],
            squeeze: ["Squeeze on the game piece", "", LBS], mu: ["Grip (friction μ)", 0.8]
        },
        compute: v => ({ radius: v.r, load: v.mu * v.squeeze, mass: 0 })  // spin-up isn't calculated
    };
    return presets;
})();

if (typeof window !== "undefined") {
    window.MechanismPresets = MechanismPresets;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = MechanismPresets;
}
