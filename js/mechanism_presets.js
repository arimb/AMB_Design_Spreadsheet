// Mechanism types for the calculator. Unit values match the <select> option values on the page.
const MechanismPresets = (() => {
    const DEG = 0.01745, INCH = 0.0254, RPM = 0.10472, FTS = 0.3048, LBS = 4.448, LB_MASS = 0.4535;
    return {
        arm: {
            name: "Arm", icon: "🦾",
            blurb: "An arm that swings up around a pivot. Enter how far it has to rotate and how heavy it is. If it's spring- or gas-shock-assisted, enter the weight left over after that help.",
            radiusLabel: "Arm length", radiusHint: "From the pivot to the arm's center of mass (its balance point)",
            massLabel: "Arm weight", massHint: "The arm plus anything it carries",
            loadLabel: "Weight to lift", loadHint: "Arm + game piece weight, minus any counterbalance (springs, gas shocks)",
            target: { type: "pos", unitKind: "rot", value: 90, unit: DEG },
            defaults: { radius: 18, radiusUnit: INCH, mass: 8, massUnit: LB_MASS, load: 10, loadUnit: LBS }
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
            massLabel: "Flywheel weight", massHint: "Flywheel plus a rough guess for the gears and shaft",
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
            massLabel: "Roller weight", massHint: "Everything that spins",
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
})();

if (typeof window !== "undefined") {
    window.MechanismPresets = MechanismPresets;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = MechanismPresets;
}
