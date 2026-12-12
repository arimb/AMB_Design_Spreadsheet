# Drivetrain simulator physics fixes: gearbox loss, braking, stator/supply current limits, wheel grip defaults

**Date:** 2026-12-12
**Status:** COMPLETED
**Bead(s):** amb-dfw, amb-kxy, amb-cor (all closed)
**Epic:** none
**Chain:** `amb-kxy, amb-dfw, amb-cor` seq `1`
**Parent:** `none — first in chain`
**Prior chain:** none — first in chain

---

## Related Handoffs

- `HANDOFF_amb-a6h_drivetrain-newcomer-ux_2026-12-12.md`: the drivetrain UI rebuild (chain amb-2yb, amb-iv6 seq 5), a separate work stream. Its open question "decide 80 A default vs brownout warning (System resistance semantics)" is **answered by this session**: the stator limit defaults to 100 A, and a new supply limit (50 A) prevents the brownout. Its other next step (test the drivetrain page at 375/768 px) is still open.

## Reference Documents

- `CLAUDE.md`: beads workflow, conservative git profile
- `docs/drivetrain.tex`: math writeup for the simulator, updated this session. The PDF has not been rebuilt.

## The Goal

The user expected FRC drivetrains to land around 5–7:1 with 4" wheels, but the simulator recommended higher ratios. The goal was to audit `simulate()` in `js/drivetrain.js` for physics errors, fix them, and bring the defaults in line with current FRC swerve practice (Kraken X60, molded spike treads, stator plus supply current limits). End state: with the defaults, the recommendation is now 6.57:1 (band 5.0–8.2) for a 20 ft sprint that stops at the end, no brownout warning, and every predictive stop lands within 0.2 ft of the target.

## Where We Are

- `js/drivetrain.js` `simulate(ratio)` has been restructured around an inner `step(s, braking)` that advances the state `s = { x, v, a, V, Vbus, I, Ibatt, slip }` by one dt.
- **Gearbox loss (amb-dfw):** removed the term `- Tloss * (v / vmax)`. It mixed motor-side torque (`Ts*(1-eff)`) into the wheel-side torque and counted the efficiency loss twice.
- **Efficiency direction (amb-kxy):** `gear = Tmotor * v >= 0 ? ratio * eff : ratio / eff`. Torque is divided by η when the motors hold the wheels back (brake or reverse).
- **Braking strength bug (amb-kxy):** the old loop set `I = 0` during brake/coast so battery current would read zero, but that also wiped the inductor state. With L/dt = 0.1 Ω far larger than R ≈ 0.008 Ω, braking came out about 15× too weak (6.6 m/s² instead of the 13.7 m/s² grip limit). Fixed by keeping `s.I` (stator current) separate from `s.Ibatt` (battery current).
- **Coast:** the `Tloss`-based coast deceleration and the `- (stop ? Tloss/eff : 0)` term are gone. Coasting now slows only through motor friction, `(0 - If)*km`, at the wheel ÷η, about 0.4–0.9 m/s² (a lower bound, since scrub and rolling resistance aren't modelled).
- **Brake timing:** each ratio first gets a stopping-distance table (`brakeV`/`brakeX`) from one simulated stop at free speed × max(1, Vrest/12), run up to max(tmax, 60) s. The sprint starts braking when `s.x + stopDist(s.v) >= xmax`, where `stopDist` is a binary search on the descending `brakeV`. This replaced `x > xmax - v²/(2·decel)` with a constant decel of μ_k·g or `2*Tloss/r/m`.
- **Battery model:** the battery supplies the motors' power, not their stator current. `Vmotor = clamp(I*R + emf, ±Vbus)`, `P = I*Vmotor` (zero while brake/coast are braking), and `Vbus` is solved from `Vbus² - Vrest·Vbus + Rtot·P = 0`. Past peak power `Vrest²/4Rtot`, Vbus is held at Vrest/2 (marked with a `shortcut:` comment). `Ibatt = P/Vbus`, and the plotted battery voltage is `s.Vbus`.
- **Supply limit (amb-cor):** new `#slim` input, "Supply current limit per motor", default 50 A. `Pmax = Isupply*(Vrest - Rtot*Isupply)`, or Infinity when the field is blank. When `I*(I*R+emf) > Pmax` the current is set to the root of `R I² + emf I - Pmax = 0` with the sign of I. The limit is skipped while braking in brake/coast mode.
- **Stator limit:** `#ilim` is relabelled "Stator current limit per motor", default changed from 80 to 100 A. The tooltip says stator and gives 80–120 A as typical for swerve.
- **Wheel grip defaults:** `#cofs` 1.1→1.6 and `#cofk` 1.0→1.4. The tooltips give about 1.6/1.4 for molded spike treads (SDS MK5, WCP X2) and about 1.1/1.0 for smooth treads.
- **Graph:** `out.current` now pushes `s.I` (stator), so it matches the stator-limit line on the power graph.
- **Slip check:** it now ignores slip after `out.brakeStart`. Skidding while braking used to produce "wheels spin for the first 1.77 s".
- **Check text:** reads "A stator current limit of about X A…" and "thanks to your N A stator current limit". The brownout message now says "Set or lower the supply current limit."
- `docs/drivetrain.tex` is updated: the battery-sag (power) equation, the η piecewise torque, the supply-limit paragraph, and the stopping section (stopping-distance table). `docs/drivetrain.pdf` has **not** been rebuilt.
- Verified in the browser (`static` launch config, http://localhost:8123/drivetrain.html): no console errors. Defaults show "Covers 20 feet in 1.89 s… battery stays above 7.7 V". Clearing the supply limit gives the 6.3 V brownout, as expected.
- Nothing committed before this handoff. The skill's close flow commits it.

## What We Tried (Chronological)

1. **Audit of the original model:** ran `simulate()` headlessly in node with a stubbed `$` (scratch `sim.js`). Defaults (Kraken X60, 154 lb, 4" wheels, 20 ft, Predictive/Brake, 80 A) gave 7.87:1. Conclusion: the high ratios come mostly from the objective (a short sprint that stops at the end), plus motor choice (NEO gave 9.43).
2. **Hypothesis: the unit-mixed Tloss term is the cause.** Scaling it by the ratio (the physically consistent version) gave 4.81:1, far too low, because efficiency was then counted twice. Instead the drag term was removed entirely, keeping only η. Defaults went from 7.87 to 8.69:1 (higher, not lower).
3. **Stator vs supply research:** CD and CTRE material found swerve drive stator 80–120 A and supply 40–70 A. The default was raised to 100 A on request. The ratio didn't change, because slip limited acceleration before current did.
4. **CoF research:** the only number for molded spike treads is Spectrum's 2.255 on SDS MK5n (tilt test, Jan 2026). Black nitrile measured 1.542; smooth treads are about 1.0–1.1. Nothing is published for WCP X2. Chose 1.6/1.4 (conservative), giving 8.98:1 with 20 ft time 2.60 s, slower than before. That oddity led to the next step.
5. **Overshoot found:** predictive stops ended at 22.4–23.1 ft on a 20 ft run, and 62.5 ft on 54 ft. At first this was blamed on brake mode being weak (6.6 m/s²). Tracing the brake phase showed `I = 0` on every step (inductor reset), so the actual cause was the state bug.
6. **First rewrite:** the step function plus the stopping table. Coast broke: it ended at 0.16 ft because the table hit tmax before stopping, giving brakeX = Infinity, which made it brake immediately and "stop" at once. Fixed by running the table up to max(tmax, 60) s and always using the real s.x.
7. **Browser check showed a brownout to 2.7–2.9 V and a bogus slip warning.** The supply current was being computed with a one-step lag, `Ibatt = I*Vmotor/Vbus_prev`, which oscillated and collapsed. Replaced with the quadratic solve. Brownout then 6.3 V, which is real: 4×100 A stator asks for about 1.7 kW, while 25 mΩ peaks at 1.61 kW. The slip check now slices to `brakeStart`.
8. **Supply limit added** (user's choice). At 50 A the minimum is 7.70 V (= 12.7 − 0.025·200). At 70 A it's 7.00 V. With no limit, 6.35 V.
9. **Bug caught during the supply-limit work:** `Pmax = max(0, Inf*(Vrest - Rtot*Inf))` gave 0 when the field is blank, which would kill all motor power. Guarded with an `Isupply < Infinity` check.

## Key Decisions

- **Gearbox loss is η only** (multiply driving, divide when held back), not a separate speed drag. Rejected: scaling Tloss by the ratio, which double-counts.
- **Coast friction is the motor's own free-current torque only.** It's a lower bound, and the user knows it. Rejected: the old `2*Tloss/(r*m)` (unit-mixed, about 3.2 m/s²). A measured coast-down number would be best.
- **Brake timing uses a per-ratio stopping-distance table, not a constant-decel formula.** Rejected: brake-mode closed form (piecewise grip cap, then a = c·v), because it can't handle the current limit, battery or slip in general. Also rejected: an O(n²) forward lookahead every step, too slow for an 80-ratio sweep. Shortcut: assumes a stop depends only on its starting speed (ignores the ~10 ms voltage ramp).
- **Defaults:** stator 100 A, supply 50 A (no default brownout; 60 A would give 6.7 V, under the 6.75 V brownout), CoF 1.6/1.4 (spike tread, deliberately below Spectrum's 2.25, since a tilt test overstates driving grip).
- **The graph shows stator current** (matching the stator-limit line), not battery current.
- **Past battery peak power, Vbus = Vrest/2** rather than cutting motor current (shortcut comment in code).
- System resistance stays 25 mΩ.

## Evidence & Data

Ratio sweep (1.5–40, 80–200 log steps). Defaults: Kraken X60 ×4, 154 lb, 4" wheels, 100% driven, 12.7 V, 25 mΩ, dt 1 ms, tmax 10 s.

| Stage | Case | Best ratio | Time | Notes |
|---|---|---|---|---|
| Original | 20 ft brake, 80 A, CoF 1.1/1.0 | 7.87 | 2.56 s | |
| Original | 54 ft stop | 5.22 | 4.84 | |
| Original | 54 ft no stop | 3.52 | 3.46 | |
| Original | 20 ft no stop | 4.97 | 1.74 | |
| Original | NEO 1.1 | 9.43 | 2.98 | |
| Original | 120 lb | 6.91 | 2.31 | |
| Tloss×ratio (rejected) | default | 4.81 | 2.81 | |
| Drag removed | default | 8.69 | 2.57 | 54 ft: 6.06, NEO 9.91 |
| CoF 1.6/1.4 + 100 A, old braking | default | 8.98 | 2.60 | stops at 23.1 ft |
| Braking fixed (lagged battery) | Brake | 6.57 | 1.89 | end 20.12 ft, peak decel −14.2 |
| | Reverse | 5.58 | 1.80 | end 20.16 |
| | Coast | 14.94 | 4.09 | end 20.00, decel −0.8 |
| | No stop | 5.14 | 1.61 | |
| | Brake 54 ft | 4.93 | 3.67 | was 62.54 ft before the fix |
| Quadratic battery, no supply limit | Brake | 6.31 | 1.86 | min 6.35 V (brownout) |
| | Brake 54 ft | 4.73 | 3.61 | |
| Final (supply 50 A) | Brake | 6.57 | 1.89 | min 7.70 V, end 20.11 ft |
| | Supply 70 A | 6.57 | 1.89 | min 7.00 V |
| | Reverse | 5.58 | 1.79 | |
| | 54 ft | 4.93 | 3.66 | |
| | No stop | 5.14 | 1.61 | |

Brake trace before the fix (ratio 8.7): v 3.84→0.11 m/s over 0.89 s, a from −5.9 to −2.4, I = 0 throughout. That's the signature of the inductor reset.

Hand calculations (defaults): km = 0.01923 Nm/A per motor, ke = 0.0189 V·s/rad, R per motor 0.0322 Ω. Brake-mode viscous constant c ≈ 25 /s, so the 13.7 m/s² grip limit holds down to about 0.54 m/s. Reverse at 100 A stator ≈ 23.5 m/s² (above grip). Battery peak power at 25 mΩ is 1.61 kW.

Free speed at each ratio for a Kraken with 4" wheels: 5:1 21.2 ft/s, 6.12 17.3, 6.75 15.7, 7.87 13.5, 9.43 11.2.

Current-limit research (CD/CTRE, 2024–2026): stator 80–120 A, supply 40–70 A. CTRE example: 4 Krakens on swerve at 120 A stator / 70 A supply, 40 A after 1 s; Phoenix 6 2025 defaults are 120/70. One team runs 100/50; others report 80–100 A stator fixed end-of-match brownouts. A worked CD example: CoF 1.1 slips at about 85 A, so pick 90 A.

CoF research: SDS molded spike 2.255 (Spectrum tilt test, relayed on CD Jan 2026; the table images couldn't be read). Black nitrile 1.542 (Spectrum 2024). VEX traction 1.1, AndyMark HiGrip 1.07 static. Nothing for WCP X2 (TPU 90A molded). Caveats: spikes shear the carpet, and the HDPE bump differs.

## Code Analysis

- `simulate(ratio)` sits at the end of `js/drivetrain.js` and reads the DOM through `$`, using globals `wf, Ts, eff, If, Is` from `readMotor()`. Ts, If and Is are multiplied by the motor count, so `km = Ts/(Is-If)` is per motor, and `R = 12/(Is-If)` is the parallel resistance of all motors combined.
- `step(s, braking)`: `connected` is false only while coasting. Then the stator clamp, then the supply clamp, torque via `gear`, slip hysteresis (`Tslip_s` sets it, `Tslip_k` clears it; slip back-calc `I = Tmotor/km + If`), Euler integration, then the battery solve and the voltage ramp `dVmax` (default 1200 V/s).
- `out.brakeStart` is the sample index where braking began (undefined for No Stop). The slip check uses `sim.slip.slice(0, sim.brakeStart)`.
- `pushCurrent = (Tslip_k/ratio/(km*eff) + If)/n` is the per-motor stator current at kinetic slip (about 122 A at the defaults with 6.57:1). It drives the slip warning text.
- Stop condition is `v < 0.1` m/s (`stopped`). Brake mode's exponential tail means low ratios (small c) take longer to stop.
- `showFeedforward` (kV/kA) is unchanged and still uses eff in the driving direction.
- Inputs bind through `$("main").on("change", "input, select", schedule)` and calculators.js URL state, so new inputs like `#slim` need no wiring.
- `js/startup_math.js` has its own `stopDist` / current-limit model for the mechanism calculator. It was not touched and isn't shared.

## Files Changed

### Source code
- `js/drivetrain.js`: `simulate()` rewrite (step function, stopping table, η direction, battery power, supply limit); slip check uses brakeStart; check texts say stator/supply.
- `drivetrain.html`: `#ilim` label and tooltip (stator, 100 A); new `#slim` field (50 A); `#cofs` 1.6 / `#cofk` 1.4 with tread-type tooltips.

### Docs
- `docs/drivetrain.tex`: battery-sag power equation, piecewise η torque, supply-limit paragraph, stopping-distance-table section. PDF not rebuilt.

### Scratch (not in repo)
- `C:\Users\Ari\AppData\Local\Temp\claude\s\897220279038\scratchpad\` contains `sim.js`, `chk2.js` and `chk3.js` (headless sweep harnesses that slice `function readMotor` onward and stub `$`), plus `drivetrain.before.js` (pre-braking-fix copy).

### Tests
- None for the drivetrain. The `test/` folder only covers mechanism and startup math.

## User Feedback & Preferences

- "i expect the average FRC robot to use a drive ratio around 5-7:1 with a 4\" wheel" is the user's sanity target. The final default is 6.57:1.
- "update current limit tooltip to say stator current": the user treats the field as a stator limit (Phoenix 6 convention).
- Asked for research limited to "chiefdelphi and github in the past two years" for current limits, and again for CoF of "molded swerve wheels like the sds mk5 or wcp x2". The user wants defaults matching current FRC swerve practice.
- "change the default current limit to 100 A".
- "Raise for molded": chose spike-tread CoF defaults over smooth-tread ones.
- Asked how braking force works per mode and how to time braking when deceleration isn't constant, then said "Fix". The user values a physically explained model.
- "Add supply limit": chose to fix the default brownout with a new input rather than change system resistance.
- Global preferences: concise and token-frugal, ponytail (minimal-diff) mode, beads for tracking, handoff skill at milestones.

## Where We're Going

1. Rebuild `docs/drivetrain.pdf` from `docs/drivetrain.tex` (LaTeX toolchain not checked this session).
2. Optional: add a coast-friction input (measured coast-down deceleration), since motor friction alone underestimates coasting drag. Coast currently recommends about 15:1.
3. Optional: drivetrain unit tests. The node harness pattern in scratch `chk3.js` could become `test/drivetrain_sim.test.js`, asserting the default best ratio is about 6.6, stop error under 0.3 ft, and min battery 7.7 V.
4. From the related handoff: test the drivetrain page at 375/768 px widths (the new `#slim` row adds height to card 1).
5. Consider whether `showFeedforward` kA should use the supply/stator limits (not examined).

## Risks & Blockers

- The stopping table assumes a stop depends only on speed. Coarse dt (for example 10 ms) would make the ignored voltage ramp matter.
- Past battery peak power the model holds Vbus = Vrest/2 without cutting motor current, so it overstates power when there's no supply limit.
- CoF 1.6/1.4 is an estimate. The only measured spike-tread number (2.255) is unverified secondhand.
- No automated coverage for `simulate()`. Regressions would only show up by hand.

## Open Questions

- Does the Talon FX stator limit apply during neutral brake mode? It's assumed to here (the clamp applies whenever connected).
- Is 25 mΩ system resistance realistic? Battery about 11–20 mΩ plus wiring; this sets the brownout threshold.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-kxy amb-cor amb-dfw

# Key files to read first
js/drivetrain.js        # simulate() at end of file
drivetrain.html         # inputs #ilim #slim #cofs #cofk
docs/drivetrain.tex     # math writeup

# Verify current state
# preview_start name "static" -> http://localhost:8123/drivetrain.html
# defaults should show: Recommended about 6.57:1, "battery stays above 7.7 V"

# Next action
Rebuild docs/drivetrain.pdf, then consider a drivetrain_sim test.
```

## Session Closed
**Closed at:** 2026-12-12
**Commit:** the `session: drivetrain-sim-physics` commit that includes this note
**Session status:** Handed off to next session
