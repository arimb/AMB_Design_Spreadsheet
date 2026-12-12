# Combined Mechanism Calculator — Design

## Intent
Students without a solid physics background can't use Mechanism Ratio or Mechanism Startup without someone explaining them. Merge the two into one self-explanatory page: start from *what you're building*, end with *a ratio you can trust*, in plain language.

## Goals
- One page replaces `mechanism.html` + `startup.html`; no duplicated inputs, no "COPY TO…" buttons.
- Mechanism-type presets rename fields into the student's terms and fill sensible defaults.
- A plain-language verdict on the chosen ratio (✓ / ⚠ / ✗ checks) above any graph or raw number.
- Every number the old pages showed is still reachable (in an expandable "Show me the details").

## Non-goals
- New physics (e.g. arm load varying with angle, closed-loop control). The existing simulation and steady-state math are reused as-is.
- Restyling the rest of the site. Other calculators untouched except links.

## Anti-goals
- Breaking existing shared links (`COPY LINK` URLs, `lead_screw.js` → `mechanism.html?...`, bookmarks to `startup.html`).
- Hiding expert controls so experienced users lose capability.

## Constraints
- Plain HTML + jQuery + Chart.js, same as the rest of the site; also packaged by Electron (`main.js`). No build step, no new dependencies.
- Imperial/Metric toggle, Copy Link, Reset, Docs button keep working.
- `out/` is build output — don't edit.
- Tests run with plain node (`node test/*.test.js`).

## Approaches
1. **Guided single page (chosen).** Preset cards → motor → answer → details, all on one scrolling page. Reuses both pages' code; the old radio-button "drive any field" mode is removed in favour of typing a ratio or clicking the graph.
2. Step-by-step wizard (one question per screen). Most hand-holding, but slow for repeat users and hides the cause→effect link between inputs and results.
3. Keep two pages, just add presets and better labels. Least work, but leaves the duplicate inputs and the copy step the user explicitly wanted gone.

## Design (as the student meets it)
1. **What are you building?** Cards: Arm, Elevator, Flywheel/Shooter, Winch/Climber, Intake/Roller, Custom. Picking one sets defaults, field labels, target type, and a 2–3 sentence "how to fill this in" blurb (from today's Example Uses text).

   | Preset | Radius label | Target | Default target |
   |---|---|---|---|
   | Arm | Arm length to center of mass | Position, rotational | 90° |
   | Elevator | Pulley/sprocket radius | Position, linear | 48 in |
   | Flywheel | Flywheel radius | Velocity, rotational | 4000 rpm |
   | Winch/Climber | Drum radius | Position, linear | 24 in, load 154 lb, 10 V |
   | Intake/Roller | Roller radius | Velocity, linear (surface speed) | 15 ft/s |
   | Custom | Radius | user picks | today's defaults |
2. **Your motor.** Motor dropdown, Number of Motors, Current Limit (per motor). Voltage, efficiency, motor constants for "Custom" under a collapsed **Advanced**.
3. **The answer.**
   - Recommended ratio range + a ratio input (pre-filled with the recommendation) + the gear-stack "Ratio Tester" next to it ("build this from gears").
   - Checks on the chosen ratio:
     - Time to target ("Reaches 90° in 0.42 s").
     - Can it hold/move the load: stall load ÷ load ≥ 1.5 ✓, 1–1.5 ⚠ "barely", < 1 ✗ "won't move".
     - Current: steady loaded current per motor vs current limit (✓ under, ⚠ over); informational "current-limited for the first X s".
   - Time-vs-ratio graph (click a point to set the ratio) and the motion graph of the chosen ratio.
4. **Show me the details** (collapsed): the old Ratio page's full table (free/loaded rot & linear speed, current, stall load, stall voltage, motor efficiency) for the chosen ratio, Max Power / Max Efficiency / Stall ratio buttons, ratio-range inputs for the graph.

Rules:
- Timestep and Max Time are not shown; Max Time is chosen automatically (e.g. grow until the fastest ratio reaches the target, capped).
- Recommended range = ratios whose time-to-target is within 10% of the fastest *and* pass the hold check. (Builder's call on exact tolerance.)
- Tooltips stay but each field also gets a short visible hint line; no hover required to understand a field.

## Compatibility
- New page lives at `mechanism.html` (keeps the URL). `startup.html` becomes a redirect to `mechanism.html` that forwards its query string.
- URL params from both old pages are accepted (field ids kept where possible; old names mapped).
- Index page: one "Mechanism Calculator" card replaces the two.

## Left to the builder
- File split: extract the simulation from `js/startup.js` into a pure `js/startup_math.js` (testable, like `mechanism_math.js`) — recommended.
- Exact visual layout, card icons (reuse `img/robotic.png`, `img/startup.png`, etc.), CSS merge of `mechanism.css`/`starup.css`.
- Auto Max Time algorithm and recommendation tolerance.
