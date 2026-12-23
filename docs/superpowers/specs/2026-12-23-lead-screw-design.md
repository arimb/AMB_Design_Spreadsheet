# Lead Screw calculator: design

Beads: amb-mj7.4 (page), amb-uqd.6 (docs). Branch: `refactor`.
"Decided" = the user chose it. "Call" = proposed by Claude, open to correction.

## Intent

Bring the Lead Screw page to the step-card design of the other refactored calculators (epic amb-mj7), fix its errors,
and also answer "will the screw survive?" (decided): buckling and whipping, which matter for long climber screws.

**Goals:** torque, efficiency, whether it holds its load, handoff to Mechanism, buckling and whipping limits with margin.
**Non-goals:** thread wear or strip strength, thrust bearing friction, ball screws, new nut materials, picking a motor.
**Failure would be:** an old link that opens with other inputs or results (outside the named fixes), or the length check
getting in the way of someone who only wants a torque.

## Approaches

1. **Check your screw (picked by the user).** Enter length and end support, see limits next to the load and speed. Shows margin.
2. Longest safe screw. One less input, but does not show the margin of a screw the student already has.

Either way the check is optional: old links have no length, so a blank length leaves the rest of the page unchanged.

## Page

    1  Screw            diameter, pitch, starts, thread angle, with the existing picture
    2  Materials        screw, nut, lubricated
    3  Load and speed   force / raise torque / lower torque / equiv. raise load / equiv. lower load
                        linear speed / rotational speed
    4  Long screw check (optional)   unsupported length, ends held
    5  Answer           sentence, efficiency, equiv. radius, backdrivable, checks, INSERT IN MECHANISM CALC

- Two columns, one at 800 px and below; no sideways scroll at 375 px. Look comes from `mechanism.css`; `lead_screw.css` only places cards.
- Card 3: type any one of the five force values and either speed. The typed one is the given (highlighted), the others are
  shaded results. All stay editable. Changing a result's unit converts it and does not make it the given.
- Everything recalculates on every change, including changes to the screw and materials.
- Missing fields get the orange "need" outline and a "Fill in the ..." message, as on Beam Bending. No starting values are added.
- "Ends held" options: One bearing at each end (default) / Solid at one end, bearing at the other / Solid at both ends /
  Solid at one end, other end free.

## Math: `src/js/math/lead_screw_math.js`, pure, SI units

Pitch p, starts n, lead l = np, mean diameter dm = d - p/2, half thread angle a, friction mu:

- Raise T = F dm/2 (pi mu dm + l cos a) / (pi dm cos a - mu l); lower T = F dm/2 (pi mu dm - l cos a) / (pi dm cos a + mu l)
- Efficiency = F l / (2 pi T_raise); backdrivable when l cos a > pi mu dm; equivalent radius = l / 2 pi
- Friction table unchanged from the current page

Long screw check, on the root diameter dr = d - p, k = dr/4, I = pi dr^4/64, A = pi dr^2/4:

- Slenderness s = K L / k, limit s1 = sqrt(2 pi^2 E / Sy)
- s > s1 (Euler): P = pi^2 E I / (K L)^2. Otherwise (Johnson): P = A (Sy - (Sy s / 2 pi)^2 / E)
- Whipping speed w = c / L^2 sqrt(E I / (rho A))

| Ends | K | c |
|---|---|---|
| bearing + bearing | 1 | 9.87 |
| solid + bearing | 0.7 | 15.42 |
| solid + solid | 0.5 | 22.37 |
| solid + free | 2 | 3.52 |

| Screw (call) | E GPa | Density g/cm3 | Yield MPa |
|---|---|---|---|
| Steel | 206 | 7.84 | 250 |
| Bronze | 110 | 8.8 | 125 |

The yield values are deliberately low and are shown on the page. Reference: 1/2-10 steel, 24 in, bearing at each end:
643 lbs and 3302 rpm; at 6 in Johnson gives 4052 lbs where Euler would claim 10294.

Warnings (call): buckling margin under 2x; speed over 80% of whipping speed. With no load or speed the limits show alone.
The page says a screw that is only pulled cannot buckle, so that line can be ignored.

## Impossible inputs: a message instead of numbers

- Friction too high to raise the load at all (pi dm cos a <= mu l)
- Pitch as large as the diameter or larger; zero or negative sizes; thread angle of 180 or more
- Brass nut on bronze screw: no friction value available
- Lower torque or load given with a sign that needs a negative force: a backdrivable screw has a negative lower torque

## Fixes, each named in the commit

1. Results follow the screw and material fields (they went stale).
2. Square threads: tooltip said 90 degrees, now 0, and 0 calculates. A link holding 90 still computes with 90.
3. Brass on bronze shows a message, not NaN.
4. Pitch keeps full precision through unit switches.
5. The Mechanism link carries the current version key and the Custom preset (`?2=&preset=custom`), so Mechanism stops applying old-link defaults

The handoff still sends the screw's efficiency and equivalent radius. The page adds: multiply in the gearbox's own efficiency, and
use either this efficiency with the real load or the equivalent raise load, not both, since that load already includes friction.

## Saved links

All existing ids, option values, unit factors and defaults stay, including the hidden `*-c` radios that say which value is
the given. New ids (length, its unit, ends) do not exist in old links. `LINK_VERSION` stays 2.

## Done when

- `test/lead_screw_math.test.js`: torque checked against an independent force balance, efficiency, each solve direction round-trips,
  the reference numbers above, Euler and Johnson meeting at s1, every impossible input. All other tests pass.
- `test/link_compat.js` against master: every difference explained by a fix above.
- Seen in a browser at 375, 768 and 1200 px, imperial and metric, reload keeps the state, handoff opens correctly in Mechanism.
- `src/docs/lead_screw.tex` rebuilt with every formula derived, then `lead_screw.pdf` and `all_docs.pdf`.

## Left to the builder

Wording, card spacing, rounding of displayed values (existing results keep their current decimals), internal function split.
