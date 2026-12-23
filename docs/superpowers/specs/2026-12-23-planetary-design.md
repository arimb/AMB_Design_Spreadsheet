# Planetary calculator: design

Beads: amb-mj7.6 (page), amb-uqd.11 (docs). Branch: `refactor`. Status: approved 2026-12-23.
"Decided" = the user chose it. "Call" = proposed by Claude, open to correction.

## Intent

Bring the last calculator to the step-card design (epic amb-mj7), fix its errors, add the gearboxes teams buy now, and
warn when the motor can break the gearbox.

**Goals:** closest stacks for a ratio, in the right stage order, with a load margin (decided: scope B).
Add WCP PlanetaryX and AndyMark Sport (decided).
**Non-goals:** bending (cantilever) loads, shock loads, 90°/180° drives, dual-motor inputs, ratchets, the Sport's 4:1
add-on stage, 3/8" hex and CIM output shafts, prices.
**Failure would be:** an old link that loses its inputs, or a "safe" mark on a stack its manufacturer rejects without
the page saying why.

## Approaches to the load check

1. **Calculate the margin from motor and current limit** (decided). Works for every motor in
   `motors.json`, and shows how close a stack is to breaking.
2. Copy the manufacturers' charts. Matches them exactly, but only for their motors at default limits, with no margin.
3. Type the output torque needed. Simplest, but misses a stalled motor breaking the gearbox.

## Page

    1  Gearbox      type, its stage options, desired ratio
    2  Motor        (optional) motor, current limit
    3  Answer       sentence for the closest stack, table of stacks, notes

Table columns: overall ratio, stages from the motor outward, number of stages, extra reduction needed, load margin.

- No motor chosen: no margin column, everything else works (call).
- Motor starts at "None". The current limit starts blank, which means 100 A (decided), or stall current if that is lower.
- Margin colors: ok at or above the type's pass mark, bad below it. The page doesn't name the part that fails first (user, after the build).
- One column at 800 px and below; no sideways scroll from the page's own content at 375 px.
- Desired ratio blank, zero or below 1, or no stack close enough: a plain message instead of an empty or broken table.

## Data: `src/ref/planetaries.json`

Torques in Nm at the output of the stage. The existing type names stay, since old links store them.

| Type | Stages: ratio (rating) | 1/2" hex output | Pass mark | Max stages |
|---|---|---|---|---|
| REV MAXPlanetary | 2 (185), 3 (290*), 4 (270), 5 (240), 9 (180) | 250 | 1.1 | 3 |
| REV UltraPlanetary | 84/29 (40), 76/21 (40), 68/13 (40) | not given | 1.1 | 4 |
| WCP PlanetaryX | 3 (320*), 4 (320*), 5 (310) | 320* | 1.1 | 3 |
| Vex VersaPlanetary | 3, 4, 5 (shaft limits), 7 (89 est.), 9 (96 est.), 10 (100) | 154 | 1.0 | 3 |

\* Highest torque tested, no failure. VersaPlanetary ratings already include a 1.2 safety factor, so its pass mark is 1.0.
Its 7:1 and 9:1 are estimates: the low end of what VEX's red/green tables allow (89-98 and 96-102 Nm).

AndyMark Sport comes only in fixed ratios, so its list is not stacked freely. Rated torque in ft-lbs, pass mark 1.1:

| Version | Ratios (rated torque) |
|---|---|
| SD | 4 (120), 12 (135), 16 (120), 20 (110) |
| HD | 12 (170), 16 (160), 20 (140), 36 (170), 48 (170), 64 (160), 80 (140), 100 (140) |

Stages: 12 = 4x3, 16 = 4x4, 20 = 4x5, 36 = 4x3x3, 48 = 4x4x3, 64 = 4x4x4, 80 = 4x4x5, 100 = 4x5x5. Stage make-up is
inferred from the 4:1 input stage and the rating, which depends only on the last stage. The 1:1 is left out: no rating.

## Math: `src/js/math/planetary_math.js`, pure

- Motor torque at current I: T = Ts (min(I, Is) - If) / (Is - If).
- Torque at the output of a stage = T x product of the ratios up to and including it. Efficiency is ignored, which
  overstates the torque slightly.
- Margin = the smallest of rating / torque over all stages and the output.
- Order: lowest rating nearest the motor; for equal ratings, the highest reduction nearest the motor. This gives the
  order REV and VEX recommend.
- Search: every combination up to the type's maximum stages whose ratio is within 0.66 to 1.5 times the desired one
  (unchanged window), closest first, then fewest stages.

## Agreement with the manufacturers

- MAXPlanetary at 80 A, pass mark 1.1: matches REV on the 10 large stacks tried for Vortex, Falcon 500 and Kraken X60.
  NEO at 125:1 to 144:1 comes out at 0.88 to 0.97, though REV allows it. 775pro at 405:1 passes, though REV rejects it.
- Two 9:1 stages: REV says "not recommended" for every motor, so those rows carry that note.
- PlanetaryX, Kraken X60 at 120 A, 125:1: 1.09, in line with WCP's "below 1.1" above 125:1.
- UltraPlanetary, NEO 550 at stall: 1.36 at 30.4:1 (allowed) and 1.09 at 37.9:1 (rejected), as in REV's chart.
- The page tells students to check the manufacturer's chart before buying.

## Saved links

Ids `type` and `desired`, type names and the default type (MAXPlanetary) stay. New ids: `motor`, `ilim`.
LINK_VERSION stays 2. Inputs load the same; the results change only by these, named in the commit:

1. UltraPlanetary uses REV's exact ratios, not the rounded names.
2. MAXPlanetary gains the 2:1.
3. Stacks stop at the maximum number of stages in the table above.
4. A desired ratio near 1 no longer lists a gearbox with no stages.

Stage order within a row also changes. `test/link_compat.js` doesn't compare tables, so rows are compared separately.

## Tests

`test/planetary_math.test.js`: the four agreement cases above, stage order, search against brute force, near-1 and
invalid ratios, AndyMark's fixed list.

## Sources

- https://docs.revrobotics.com/ion-build/motion/maxplanetary-system/load-ratings and https://www.revrobotics.com/rev-21-2100/
- https://docs.revrobotics.com/rev-crossover-products/ultraplanetary/cartridge-details and .../load-ratings
- https://docs.wcproducts.com/welcome/gearboxes/planetaryx/general-info/load-ratings
- VEX VersaPlanetary Load Ratings Guide, 2019-10-28: http://link.vex.com/vexpro/pdf/VersaPlanetary-LoadRatings
- https://andymark.com/products/sport-gearbox (Gearbox Ratios tab)

## Unconfirmed

- The 2:1 MAXPlanetary's exact ratio: REV gives only the nominal value.
- Maximum stages: taken from the charts and kits; no manufacturer states a limit.
- What AndyMark's "rated torque" includes, so it gets the stricter 1.1 pass mark.
