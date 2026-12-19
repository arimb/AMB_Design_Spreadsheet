// Old Ratio-page links must land on the ratio the old page showed. The fixture holds links and the ratio the
// pre-refactor mechanism.html displayed for them (recorded in the browser with test/link_compat.js).
const assert = require("assert");
const path = require("path");
const { legacyRatio } = require("../src/js/math/mechanism_legacy.js");
const motors = require("../src/ref/motors.json");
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
