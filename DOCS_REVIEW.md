# Docs review: text that isn't about the calculation

Found in `src/docs/*.tex` on 2026-12-25/26. The docs should explain the physics (forces, torques, currents, motion laws, assumptions), not page behavior, input handling, or how the computer solves it (timesteps, integration methods, search and stop conditions).

- **Using**: ✔ = inside a "Using the Calculator" section, (✔) = an equivalent section under another name.
- **Remove**: nothing about the calculation is lost. **Reword**: keep only the calculation fact. **Keep?**: needs a decision.
- **Status**: Chain/Belt, Gearbox Options and Reduction Swap have no Status column; their rows have not been checked off.
- Undecided **Keep?** rows: M21, G3, G5, G9, R6, R10. The suggestion for each is to keep it.
- Not checked: text inside the diagram images.

After changing a doc, rebuild its PDF and `all_docs.pdf`.

## Mechanism
M1, M12 and M14 are done and left out. Line numbers of open rows match the committed file; those of done rows are from before the edit.

| # | Using | Line | Text | Suggest | Status |
|---|:-:|---|---|---|---|
| M22 | | 36 | "the start-up behavior… comes from a time simulation" | Reword: "comes from the motor's torque and the mechanism's inertia" | Open |
| M2 | ✔ | 42 | "are under **Motor specs**; pick the 'Custom' motor to type your own" | Reword: keep symbols and defaults | Open |
| M3 | ✔ | 44 | "For Custom you enter… the other types ask for…", Goal options | Reword: keep the mass-at-radius model, x = rθ, v = rω | Open |
| M4 | ✔ | 46 | "fills it in… click the graph… **Build it from gears**… Links open Gearbox Options…" | Remove | Open |
| M5 | ✔ | 48 | "Below that are feedforward estimates, a graph… **Show me the details**… buttons" | Remove | Open |
| M6 | | 106 | "These are the numbers under **Show me the details**…" | Reword: "For a gear ratio G:" | Open |
| M16 | | 108 | "Speeds are shown as rotation ω and as straight-line speed" | Reword: "The straight-line speed is v = rω" | Open |
| M7 | | 122 | "The checks under the ratio use these… a warning appears if η < 40%" | Reword: keep thresholds | Open |
| M17 | | 122 | "An intake with no squeeze entered has no load to compare with…" | Remove, or keep only the 5 lb and 1 lb rules of thumb | Open |
| M8 | | 124, 126 | "Ratio Buttons" heading, "The three buttons set…" | Reword: "Characteristic Ratios" | Open |
| M9 | | 160 | "Typing a… in **Show me the details** solves for the gear ratio" | Reword: keep "each solves one equation for G" | Open |
| M10 | | 187–189 | "Graphs at Every Ratio" section | Remove | Open |
| M23 | | 191 | Heading "Start-Up Simulation" | Reword: "Start-Up Time" | Done |
| M24 | | 193 | "the calculator simulates its start-up response from rest" | Reword: "we find its acceleration from rest" | Open |
| M25 | | 255–259 | One-timestep change in ω and θ, with equations | Remove | Done |
| M26 | | 261–274 | Runge-Kutta paragraph and both equation blocks | Remove | Done |
| M27 | | 276 | "we simulate… one timestep (dt = 1 ms) at a time, until the goal is reached" | Reword: "Starting from rest, α = dω/dt and ω = dθ/dt give the speed and position over time" | Done |
| M18 | | 276 | "or the maximum time runs out" | Remove | Done |
| M19 | | 276 | "Runge-Kutta step would be unstable, so the exact solution… is used instead" | Remove | Done |
| M28 | | 255 | "For *come to a stop*, the motors switch to −V…", α_brake formula | Keep: physics | Kept |
| M29 | | 255 | "If the motors can't produce more torque than the load…" | Keep: physics | Kept |
| M11 | | 257 | "The motion graph shows… (hidden until clicked in the legend)" | Remove | Open |
| M30 | | 257 | "The simulation assumes full power until the goal is reached" | Reword: "This assumes full power…" | Done |
| M31 | | 261 | "the fastest simulated ratio" | Reword: "the fastest ratio" | Done |
| M13 | | 261, 264 | "the page says so" (twice), "is shaded on the graph as nearly as fast" | Remove | Open |
| M32 | | 265 | "no simulation; the recommendation is…" | Remove "no simulation;" | Done |
| M20 | | 265 | "With no squeeze entered (the default)" | Reword: "With no squeeze" | Open |
| M21 | | 265 | "the page recommends the smallest ratio that can, plus 5%" | Keep?, dropping "the page" | Open |
| M15 | | 288, 297 | "The feedforward table gives…", "k_G is shown only for…" | Reword: "k_G applies only to…" | Open |

## Drivetrain
Everything after "Using the Page" is done. Line numbers of done rows are from before the edit. D22 was later changed: v and x are given as integrals.

| # | Using | Line | Text | Suggest | Status |
|---|:-:|---|---|---|---|
| D15 | | 43 | "It simulates a full-power straight-line sprint… at many gear ratios" | Reword: "It finds the ratio with the fastest full-power sprint over a chosen distance" | Open |
| D1 | ✔ | 47 | "Work through steps 1–3… hovering over its info icon explains it" | Remove | Open |
| D2 | ✔ | 50–52 | Input lists, "Under *Advanced: …*", "'Custom' to type your own" | Reword: keep inputs and defaults, drop menu locations | Open |
| D16 | ✔ | 52 | "*Max sim. time*… and *Sim. timestep*…" | Remove | Open |
| D3 | ✔ | 53 | "the recommended ratio is filled in… (click it to try a ratio)" | Remove | Open |
| D4 | | 58 | 31- and 51-ratio search, "the page lists the range of ratios within 5%" | Remove; keep "the fastest ratio is recommended" | Done |
| D8 | | 58 | "A sprint that doesn't finish within the max sim. time doesn't count" | Remove | Done |
| D5 | | 66 | "the page suggests this as the stator current limit" | Reword: keep the 0.1 s slip rule | Done |
| D6 | | 68 | "the page warns that the robot controller would cut power" | Reword: "below the brownout voltage, the robot controller cuts power" | Done |
| D9 | | 70 | "per drive motor controller, in meters, feet or motor rotations" | Reword: drop the unit list | Done |
| D17 | | 79 | Heading "Simulation Calculations" | Reword: "Motor and Robot Model" | Done |
| D18 | | 81 | "The simulation runs one timestep dt at a time…" | Reword: "The robot starts at rest, at full voltage" | Done |
| D19 | | 107–110 | Inductance term L(I − I_prev)/dt, with equation | Remove; "Second," on line 112 also changes | Done |
| D10 | | 119 | "(using the previous timestep's V_bus instead makes the voltage flip…)" | Remove | Done |
| D20 | | 121–124 | Current equation with L/dt and I_prev | Reword: I = (d·V_rest − k_e ω) / (R + R_sys d²) | Done |
| D21 | | 126 | "For the purposes of this simulation, we assume…" | Reword: "We assume…" | Done |
| D11 | | 138 | "a higher limit is treated as this one…" | Remove | Done |
| D12 | | 145 | "there is no solution, and we hold V_bus = V_rest/2" | Remove | Done |
| D22 | | 171–174 | "constant over the timestep…", v and x step equations | Remove; end at a = F/m | Done |
| D23 | | 177 | "At the end of each timestep, V_cmd moves toward its target…" | Reword: "V_cmd changes at the voltage ramp rate toward its target", keep the targets | Done |
| D7 | | 177 | "1200 V/s if the field is blank" | Keep? ("if no ramp is set") | Done |
| D24 | | 181 | "At the end of each timestep, we check whether the conditions for ending…" | Remove | Done |
| D13 | | 183 | "its speed is below 0.1 m/s" (twice) | Reword: "ends when the robot stops" | Done |
| D25 | | 187–190 | "we simulate one stop with the same timestep equations… we record the stopping distance" | Reword: "d(v) is the distance needed to stop from speed v. Stopping starts when x + d(v) ≥ x_sprint" | Done |
| D14 | | 187 | "the larger of the max sim. time and 60 s (with timesteps of at least 20 ms…)" | Remove | Done |
| D26 | | 192 | "This assumes a stop depends only on the speed it starts from…" | Remove | Done |

D19 and D20 give the steady-current equation, so the doc no longer mentions the 0.1 mH inductance that the calculator includes.

## Chain/Belt
| # | Using | Line | Text | Suggest |
|---|:-:|---|---|---|
| C1 | ✔ | 47 | "pick a **Type**… Pick **Custom**… **Reference dimensions**…" | Reword: keep the pitch and C-C adder definitions |
| C2 | ✔ | 48 | "enter **Sprocket 1 teeth**… Their **Pitch diameter** is shown" | Remove |
| C3 | ✔ | 49–53 | The two input modes, "(default)", "(blank means 1…)" | Reword: keep the rounding rule |
| C4 | ✔ | 54 | Result list, "A warning appears if…" | Reword: keep the three conditions and the clearance definition |
| C6 | | 96 | Bisection: start range, "halve that range 100 times…" | Remove; keep "can't be solved for D directly, so it is solved numerically" |
| C5 | | 96 | "it is too short and no C-C is shown" | Reword: "there is no solution" |

## Gearbox Options
| # | Using | Line | Text | Suggest |
|---|:-:|---|---|---|
| G1 | | 36 | "Everything updates as soon as you change a value; a blank limit means no limit" | Remove |
| G9 | | 38 | "(last updated 12/23/2026)" | Keep? It dates the data |
| G2 | (✔) | 40–51 | Whole "Steps" section | Reword: keep axle numbering and the one/two-stage layouts |
| G3 | | 59 | "only exact matches are shown" | Keep? |
| G4 | | 70 | "for **Axle Bore**… for **Custom**… **None** skips the check. The default is…" | Reword: keep the radius rule |
| G10 | | 72 | "The calculator tries every combination of the allowed gears" | Remove |
| G5 | | 72 | "Gearboxes are sorted by how far their ratio is…" | Keep? It defines "best" |
| G6 | | 74–76 | Whole "Results" section | Remove |
| G7 | | 87–95 | Example: "we uncheck REV and AM", "stays None", "set… to Custom" | Reword as design choices |
| G8 | | 97–111 | Example table's "Others" column, "Clicking +4 lists…" | Reword: keep the results, drop the column and the click |

## Reduction Swap
This doc has no "Using" section; all of it follows the page's steps 1–4.

| # | Using | Line | Text | Suggest |
|---|:-:|---|---|---|
| R1 | | 36 | "Everything updates as soon as a value changes" | Remove |
| R3 | | 38, 50, 53, 67 | Headings numbered to match the page steps | Reword: drop numbers, "Options" → "Finding Pairs" |
| R2 | | 38–47 | "**Set by** picks how…", "type the **C-C distance** in" | Reword: keep the equation and method |
| R6 | | 42, 48, 51 | "(default 20)", "(default 0.01 in)", "(default 5%)" | Keep? |
| R7 | | 51 | "A ratio below 1 (an overdrive) works too" | Remove |
| R4 | | 54 | "Tick each part type you can use…" | Reword: keep the table |
| R8 | | 65 | "Not every tooth count in a range is sold…" | Keep: a real limit |
| R9 | | 80 | "(found by bisection)" | Remove |
| R10 | | 80 | "Pairs whose pulleys or sprockets would overlap… are left out" | Keep? It has the overlap condition |
| R5 | | 82 | "Each row shows… sorted closest C-C first… '(odd)'… '(teeth may hit)'…" | Reword: keep the C-C limit, half-link and 2-pitch rules |

## Projectile
| # | Using | Line | Text | Suggest | Status |
|---|:-:|---|---|---|---|
| P1 | ✔ | 49–54 | "Pick one of three questions" | Reword: keep what each one solves for | Open |
| P2 | ✔ | 68, 75 | "off unless **Include drag & spin** is checked", "off unless **Check an obstacle** is checked" | Remove; keep the variable definitions | Open |
| P8 | ✔ | 71 | "The obstacle check uses it too, even without drag" | Remove | Open |
| P3 | ✔ | 79 | "If the ball diameter is blank… the Answer card says so" | Remove | Open |
| P4 | ✔ | 83 | "The **Answer** card states the result… red bar… green dot… it says why" | Remove | Open |
| P5, P12 | | 88 | "simulate the shot step by step…", "With **Include drag & spin** checked…" | Reword: "Gravity, and optionally drag and lift, act on the ball" | Done |
| P13 | | 123–127 | "each time step of dt = 1 ms calculates ā…", with equations | Reword: keep the starting position and velocity, remove the step equations | Done |
| P14 | | 129 | "The position uses the velocity at the start of the step… this step is exact" | Remove | Done |
| P9 | | 131–136 | "The simulation stops when…", "The last step is then interpolated back…" | Remove; keep the arrival angle formula | Done |
| P10 | | 136 | "If the ball reaches the floor first, or a Falling shot tops out below h_target, there is no answer" | Keep: physics | Kept |
| P15 | | 138 | "Without drag and spin these match the parabolic trajectory equations" | Reword: "Without drag and spin, the path is a parabola" | Done |
| P6 | | 215 | "the calculator says so. It then simulates the found launch… to draw it and check…" | Remove; keep "Otherwise no launch works" | Done |
| P16 | | 220 | "the height of the simulated path where it first reaches…" | Reword: "the height of the path at x_obs" | Done |
| P11 | | 220 | "(interpolated between steps)" | Remove | Done |
| P7 | | 220 | "If the obstacle is past the target, the Answer card says so" | Remove | Done |
| P17 | | 225 | "calculates the lift coefficient from the spin factor at each time step" | Reword: "C_L changes as the ball's speed changes" | Done |

## Pneumatics
| # | Using | Line | Text | Suggest | Status |
|---|:-:|---|---|---|---|
| N1 | | 43 | "Everything updates as soon as you change a value" | Remove | Open |
| N2 | ✔ | 47 | "Press **+ ADD CYLINDER**… Each cylinder has a name, a length unit" | Reword: keep the tip on combining cylinders | Open |
| N3 | ✔ | 50–52 | "are shown next to them", "Leave it blank if…" | Reword: keep symbols and defaults | Open |
| N4 | ✔ | 55 | "Up to three kinds of tank, each with a **Name**…" | Reword: keep the pressure meaning and default | Open |
| N5 | ✔ | 57 | Compressor choices and fields | Reword: keep the 95/120 psig defaults | Open |
| N6 | ✔ | 59 | "A graph of the stored pressure every second… the page says **Enough air**…" | Reword: keep the pass/fail rule and last sentence | Open |
| N13 | | 63 | "run discretely in time with timesteps of one second" | Remove; keep "All pressures are gauge pressures" | Done |
| N14 | | 65–74 | Energy "at any timestep", E_{n+1}, P_{n+1} | Reword as a change: ΔP = (W_comp − ΣW_cyl) / V | Done |
| N7 | | 76–78 | "the page also clamps it at 0 psig…", pressure "at the start of that step", equation | Remove | Done |
| N15 | | 83 | "the volume V in a step is" | Reword: "the volume V is" | Done |
| N9 | | 88 | "When a step crosses a tank's pressure…" | Remove | Done |
| N10 | | 88 | "Tanks set to 120 psig or more always supply air. If every tank is set lower…" | Remove | Done |
| N8 | | 92, 117 | "**Total storage** shown on the page", "forces shown on the page" | Reword: drop "shown on the page" | Done |
| N11, N16 | | 119–124 | "number of actuations… in a given timestep", the (t − t_s) mod T rule, "T blank" | Reword: "Each cylinder uses W_cycle once every T seconds, from t_s to t_e" | Done |
| N17 | | 130–136 | Compressor work "· Δt" | Keep, with Δt defined as the running time | Done |
| N12 | | 138 | "at the start of the match it runs unless…" | Remove | Done |

## Beam Bend
| # | Using | Line | Text | Suggest | Status |
|---|:-:|---|---|---|---|
| B1 | ✔ | 48 | "pick whether the beam is held…", "**Attached** sets whether" | Reword: keep the solid vs. bearing explanation | Open |
| B2 | ✔ | 49 | "pick from the lists, or choose Custom…" | Remove | Open |
| B3 | ✔ | 51 | "fill in the lengths and the force or torque…" | Remove | Open |
| B4 | ✔ | 52 | "A warning appears when… 1%", "shown to 3 significant figures" | Reword: keep 1% as a guideline | Open |
| B7 | ✔ | 52 | "The calculator only finds bending…" | Remove; line 43 says it | Open |
| B5 | | 57, 59 | "You can choose one of the pre-defined materials or enter these values manually", "These can also be entered manually" | Remove | Done |
| B8 | | 313 | "The beam weight here includes the part between the bearings…" | Keep: a calculation | Kept |
| B6 | | 341 | "The calculator shows it in degrees." | Remove; keep "This is in radians." | Done |

## Lead Screw
| # | Using | Line | Text | Suggest | Status |
|---|:-:|---|---|---|---|
| L6 | ✔ | 49 | "There is no value for a brass nut on a bronze screw" | Remove; the table shows it | Open |
| L1 | ✔ | 50 | "type any one load or torque… The value typed last is highlighted" | Remove | Open |
| L2 | ✔ | 51 | "Leave the length blank to skip it" | Remove | Open |
| L3 | ✔ | 52 | "The button opens the Mechanism Calculator…" | Remove | Open |
| L7 | | 120–124 | "There are two ways to use these in the Mechanism Calculator…" | Keep: avoids counting friction twice | Kept |
| L4 | | 122 | "The button on the page sends η alone" | Remove | Done |
| L5 | | 162, 187 | "the page warns when it is less than 2 times the load", "The page warns above 80%" | Reword as recommended limits | Done |

## Planetary
| # | Using | Line | Text | Suggest | Status |
|---|:-:|---|---|---|---|
| T1 | ✔ | 49 | "Leave the limit blank for 100 A. With no motor chosen…" | Reword: "default 100 A" | Open |
| T2 | ✔ | 50 | "from 0.66 to 1.5 times… closest first… hidden… A button shows them" | Remove; keep "Stages are listed from the motor outward" | Open |
| T3 | | 63 | "which is shown as 1 : (R/R_d) and marked OD" | Reword: "(an overdrive)" | Done |
| T4 | | 102 | "The page lists stacks of up to the number of stages shown" | Reword: "Stages is the most stages considered" | Done |
| T5 | | 116 | "so these are marked with !" | Reword: keep REV's advice | Done |
| T6 | | 127 | "the calculator only lists the ratios that are sold", "the ones shown are worked out…" | Reword: "The stages inside are worked out from…" | Done |
