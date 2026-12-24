// What is wrong with a typed value, as the end of a sentence starting with the field's name ("must be more than 0."),
// or "" when it is fine. Blank is fine here: each page decides what a blank field means.
// The limits are the field's HTML attributes: min, max, step="1" for whole numbers, data-above for "more than".
function inputProblem({value, badInput = false, min = "", max = "", step = "", above = ""}) {
    if (badInput) return "must be a number.";
    if (value === "") return "";
    const v = +value, whole = step === "1";
    const lowOk = above !== "" ? v > +above : min === "" || v >= +min;
    if (Number.isFinite(v) && lowOk && (max === "" || v <= +max) && (!whole || Number.isInteger(v))) return "";
    const range = [above !== "" ? `more than ${above}` : min !== "" && `at least ${min}`, max !== "" && `at most ${max}`].filter(Boolean).join(" and ");
    return `must be ${[whole && "a whole number", range].filter(Boolean).join(", ") || "a number"}.`;
}

if (typeof module !== "undefined") module.exports = {inputProblem};
