# Docs review: text that isn't about the calculation

Found in `src/docs/*.tex` on 2026-12-25/26. The docs should explain the physics (forces, torques, currents, motion laws, assumptions), not page behavior, input handling, or how the computer solves it (timesteps, integration methods, search and stop conditions).

- **Remove**: nothing about the calculation is lost. **Reword**: keep only the calculation fact. **Keep?**: needs a decision.
- **Status**: Open = not applied yet, Kept = stays in the doc on purpose.
- Done rows and all "Using the Calculator" rows were removed on 2026-12-26; they are in the git history.
- Undecided **Keep?** rows: M21, G5, G9. The suggestion for each is to keep it.
- Not checked: text inside the diagram images.

After changing a doc, rebuild its PDF and `all_docs.pdf`.

## Mechanism
| # | Line | Text | Suggest | Status |
|---|---|---|---|---|
| M22 | 36 | "the start-up behavior… comes from a time simulation" | Reword: "comes from the motor's torque and the mechanism's inertia" | Open |
| M6 | 106 | "These are the numbers under **Show me the details**…" | Reword: "For a gear ratio G:" | Open |
| M16 | 108 | "Speeds are shown as rotation ω and as straight-line speed" | Reword: "The straight-line speed is v = rω" | Open |
| M7 | 122 | "The checks under the ratio use these… a warning appears if η < 40%" | Reword: keep thresholds | Open |
| M17 | 122 | "An intake with no squeeze entered has no load to compare with…" | Remove, or keep only the 5 lb and 1 lb rules of thumb | Open |
| M8 | 126 | "The three buttons set three characteristic points" | Reword: "There are three characteristic points" | Open |
| M9 | 160 | "Typing a… in **Show me the details** solves for the gear ratio" | Reword: keep "each solves one equation for G" | Open |
| M10 | 187–189 | "Graphs at Every Ratio" section | Remove | Open |
| M28 | 255 | "For *come to a stop*, the motors switch to −V…", α_brake formula | Keep: physics | Kept |
| M29 | 255 | "If the motors can't produce more torque than the load…" | Keep: physics | Kept |
| M11 | 257 | "The motion graph shows… (hidden until clicked in the legend)" | Remove | Open |
| M13 | 261 | "is shaded on the graph as nearly as fast" | Remove, or reword: "is nearly as fast" | Open |
| M21 | 265 | "the page recommends the smallest ratio that can, plus 5%" | Keep?, dropping "the page" | Open |
| M15 | 288, 297 | "The feedforward table gives…", "k_G is shown only for…" | Reword: "k_G applies only to…" | Open |

## Drivetrain
| # | Line | Text | Suggest | Status |
|---|---|---|---|---|
| D15 | 43 | "It simulates a full-power straight-line sprint… at many gear ratios" | Reword: "It finds the ratio with the fastest full-power sprint over a chosen distance" | Open |

The doc gives the steady-current equation, so it no longer mentions the 0.1 mH inductance that the calculator includes.

## Chain/Belt
Nothing left.

## Gearbox Options
| # | Line | Text | Suggest | Status |
|---|---|---|---|---|
| G9 | 38 | "(last updated 12/23/2026)" | Keep? It dates the data | Open |
| G4 | 74 | "for **Axle Bore**… for **Custom**… **None** skips the check." | Reword: keep the radius rule | Open |
| G10 | 76 | "The calculator tries every combination of the allowed gears" | Remove | Open |
| G5 | 76 | "Gearboxes are sorted by how far their ratio is…" | Keep? It defines "best" | Open |
| G7 | 87–95 | Example: "we uncheck REV and AM", "stays None", "set… to Custom" | Reword as design choices | Open |
| G8 | 97–111 | Example table's "Others" column, "Clicking +4 lists…" | Reword: keep the results, drop the column and the click | Open |

## Reduction Swap
| # | Line | Text | Suggest | Status |
|---|---|---|---|---|
| R2 | 38–47 | "**Set by** picks how…", "type the **C-C distance** in" | Reword: keep the equation and method | Open |
| R7 | 51 | "A ratio below 1 (an overdrive) works too" | Remove | Open |
| R4 | 54 | "Tick each part type you can use…" | Reword: keep the table | Open |
| R8 | 65 | "Not every tooth count in a range is sold…" | Keep: a real limit | Kept |

## Projectile
Nothing left.

## Pneumatics
Nothing left.

## Beam Bend
| # | Line | Text | Suggest | Status |
|---|---|---|---|---|
| B8 | 313 | "The beam weight here includes the part between the bearings…" | Keep: a calculation | Kept |

## Lead Screw
| # | Line | Text | Suggest | Status |
|---|---|---|---|---|
| L7 | 120–124 | "There are two ways to use these in the Mechanism Calculator…" | Keep: avoids counting friction twice | Kept |

## Planetary
Nothing left.
