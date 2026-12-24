// Old Ratio-page links must land on the ratio the old page showed. The fixture holds links and the ratio the
// pre-refactor mechanism.html displayed for them (recorded in the browser with test/link_compat.js).
const assert = require("assert");
const path = require("path");
const { legacyRatio } = require("../src/js/math/mechanism_legacy.js");
// The fixture was recorded with the specs of its day. The site replays old links with the current specs (corrected 12/2026),
// so links to these motors now land on a slightly different ratio.
const motors = { ...require("../src/ref/motors.json"), "Kraken X60": [6065, 7.16, 2, 374.4], "NEO 1.1": [5676, 2.6, 1.8, 105] };
const fixture = require("./fixtures/legacy_mechanism_links.json");

let failures = 0;
for (const { query, oldRatio } of fixture) {
    const r = legacyRatio(new URLSearchParams(query), motors);
    const shown = r === null ? "" : String(+(r.toFixed(2)));
    if (shown !== oldRatio) {
        failures++;
        console.error(`FAIL ${query}: old page showed "${oldRatio}", replay gives "${shown}"`);
    }
}
assert.strictEqual(failures, 0, `${failures} of ${fixture.length} old links land on a different ratio`);
console.log(`ok - ${fixture.length} old Ratio-page links land on the old ratio (${path.basename(__filename)})`);
