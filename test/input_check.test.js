const assert = require("node:assert/strict");
const { inputProblem } = require("../src/js/math/input_check.js");

const motors = {min: "1", step: "1"}, eff = {min: "0", max: "100", step: "any", above: "0"};
const cases = [
    [{...motors, value: "4"}, ""],
    [{...motors, value: "2.5"}, "must be a whole number, at least 1."],
    [{...motors, value: "0"}, "must be a whole number, at least 1."],
    [{...motors, value: ""}, ""],
    [{...motors, value: "", badInput: true}, "must be a number."],
    [{...eff, value: "100"}, ""],
    [{...eff, value: "0"}, "must be more than 0 and at most 100."],
    [{...eff, value: "100.1"}, "must be more than 0 and at most 100."],
    [{min: "0", step: "any", value: "0"}, ""],
    [{min: "0", step: "any", value: "-1e-9"}, "must be at least 0."],
    [{step: "any", value: "-5"}, ""],
    [{min: "-90", max: "90", value: "-90"}, ""],
];
for (const [input, expected] of cases) assert.equal(inputProblem(input), expected, JSON.stringify(input));
console.log("ok - input limits and messages");
