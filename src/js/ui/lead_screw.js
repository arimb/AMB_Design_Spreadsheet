const FORCES = ["force", "traise", "tlower", "lraise", "llower"], SPEEDS = ["lin", "rot"];
const LABELS = {od: "diameter", pitch: "pitch", starts: "number of starts", angle: "thread angle"};

// Runs before calculators.js's ready handler (script order in the page), so the pitch converts before the
// diameter's unit is marked as changed
$(function(){

    // 5 significant digits, so switching units (or reopening the link) gives the same pitch back
    $("#od-u").on("change", function(){
        const pitch = $("#pitch"), factor = $(this).data("unit-factor") / this.value;
        if (pitch.val() !== "" && factor !== 1) pitch.val(+(pitch.val() * factor).toPrecision(5)).trigger("change");
    });

    // The value typed last is the given one; its hidden radio keeps that in the link. Links that don't say: the last one listed.
    const params = [...new URLSearchParams(window.location.search)];
    for (const ids of [FORCES, SPEEDS]) {
        const listed = params.filter(([k, v]) => v && ids.includes(k)).pop();
        if (listed && !params.some(([k, v]) => v === "^" && ids.some(id => k === id + "-c"))) {
            const radio = $(`#${listed[0]}-c`).prop("checked", true);
            setTimeout(() => saveFields(radio));  // into the link, once it is read
        }
        // "input" only comes from typing, not from a unit switch or a link being loaded
        $(ids.map(id => "#" + id).join()).on("input", function(){
            const radio = $(`#${this.id}-c`);
            if (!radio.prop("checked")) radio.prop("checked", true).trigger("change");
        });
    }

    $("button.insert").on("click", () => {
        const q = new URLSearchParams([[LINK_VERSION, ""], ["preset", "custom"], ["gbx_eff", $("#eff").val()], ["radius-u", $("#od-u").val()], ["radius", $("#equiv_radius").val()],
            ["load-u", {"9.801": "9.81"}[$("#force-u").val()] ?? $("#force-u").val()], ["load", $("#force").val()]]);  // kg differs slightly there
        const speed = Math.abs(num("lin"));  // the goal can't be negative
        if (speed > 0) [["by_vel", "^"], ["stop-vel-lin-u", $("#lin-u").val()], ["stop-vel-lin", speed]].forEach(p => q.append(...p));
        window.open("mechanism.html?" + q, "_blank");
    });

    // on document: runs after the unit conversion bound to the field itself
    $(document).on("input change", "input, select", update);
    update();

});

const num = id => parseFloat($("#" + id).val());
const si = id => num(id) * $(`#${id}-u`).val();
const withUnit = id => `<b>${$("#" + id).val()} ${$(`#${id}-u option:selected`).text()}</b>`;
// 3 significant digits below 1, where fixed decimals would round small torques away
const round = (v, digits) => +(Math.abs(v) < 1 ? v.toPrecision(3) : v.toFixed(digits));

function update(e) {
    // half-typed numbers ("0" on the way to 0.75) wait until the field is left
    if (e?.type === "input" && e.target.type === "number" && fieldProblem(e.target)) return;
    const unit = $("#od-u").val(), show = (id, v, digits) => $("#" + id).val(Number.isFinite(v) ? +v.toFixed(digits) : "");
    $("span.pitch").text($("#od-u option:selected").text());

    // Each group: the value typed last is given, the others are results
    const givenIn = ids => ids.find(id => $(`#${id}-c`).prop("checked"));
    for (const ids of [FORCES, SPEEDS]) {
        const given = givenIn(ids);
        ids.forEach(id => $("#" + id).toggleClass("given", id === given).toggleClass("result", !!given && id !== given));
    }

    const missing = Object.keys(LABELS).filter(id => $("#" + id).val() === "");
    $("input").removeClass("need");
    missing.forEach(id => $("#" + id).addClass("need"));

    const refuse = problems => !inputsOk("#eff, #equiv_radius, #backdrive, input.result", problems) && $("button.insert").prop("disabled", true);
    if (refuse([
        num("pitch") >= num("od") && [["pitch", "od"], "Pitch P must be less than Diameter d."],
        num("angle") >= 180 && [["angle"], "Thread angle α must be less than 180°."]
    ])) return;

    const d = num("od") * unit, p = num("pitch") * unit;
    const pair = FRICTION[$("#nut-mat").val()][$("#screw-mat").val()];
    const s = screwProps(d, p, num("starts"), num("angle"), pair ? pair[$("#lube").prop("checked") ? 1 : 0] : NaN);
    const turns = s && pair;  // the torques are known

    let problem = "";
    if (missing.length) problem = `Fill in the ${missing.map(id => LABELS[id]).join(", ")}.`;
    else if (!s) problem = p >= d && p > 0 && d > 0 ? "The pitch must be smaller than the diameter."
        : "The diameter, pitch and starts must be more than 0, and the thread angle from 0° up to 180°.";
    else if (!pair) problem = "There is no friction value for a brass nut on a bronze screw. Pick another nut or screw material.";
    else if (Number.isNaN(s.raise)) problem = "The thread is too steep for this much friction: no torque can raise the load.";

    show("eff", turns ? s.eff * 100 : NaN, 1);
    show("equiv_radius", s ? s.radius / unit : NaN, 4);
    $("#backdrive").val(turns ? s.backdrivable ? "Yes" : "No" : "");
    $("button.insert").prop("disabled", $("#eff").val() === "");

    // Each group: the given value stays as typed, the others are worked out from it
    const fill = (ids, given, values, digits) => ids.forEach((id, i) => {
        const el = $("#" + id);
        if (given && id !== given) el.val(Number.isFinite(values[i]) ? round(values[i] / $(`#${id}-u`).val(), digits[i]) : "");
    });

    const givenForce = givenIn(FORCES);
    const F = s && givenForce ? solveForce(s, givenForce, si(givenForce)) : NaN;
    if (!problem && F < 0) {
        return refuse([[[givenForce], ["tlower", "llower"].includes(givenForce)
            ? `This screw ${s.backdrivable ? "is backdrivable, so its lower torque and load are negative" : "isn't backdrivable, so its lower torque and load are positive"}.`
            : "Loads and torques to raise can't be negative."]]);
    }
    fill(FORCES, givenForce, [F, F * s?.raise, F * s?.lower, F * s?.raise / s?.radius, F * s?.lower / s?.radius], [2, 2, 2, 2, 2]);

    const givenSpeed = givenIn(SPEEDS);
    const rev = !s || !givenSpeed ? NaN : givenSpeed === "rot" ? si("rot") : si("lin") / s.lead;  // rev/s
    fill(SPEEDS, givenSpeed, [rev * s?.lead, rev], [2, 0]);

    $("#problem").text(problem).toggle(problem !== "");
    const holds = turns && (s.backdrivable ? "The load can push the screw back when the motor is off." : "The screw holds the load when the motor is off.");
    $("#answer").html(problem ? "" : (F > 0 ? `Raising ${withUnit("force")} takes ${withUnit("traise")} of torque. ` : "") + holds).toggle(!problem);

    // Long screw check
    const L = si("len"), long = s && $("#len").val() !== "", material = $("#screw-mat").val(), checks = [];
    if (long && !(L > 0)) checks.push(["bad", "The unsupported length must be more than 0."]);
    else if (long) {
        const limit = bucklingLoad(d - p, L, $("#ends").val(), material), forceU = $("#force-u");
        const whip = whipSpeed(d - p, L, $("#ends").val(), material) / (2*Math.PI);
        const margin = limit / F, share = Math.abs(rev) / whip;
        checks.push([!(F > 0) ? "info" : margin >= 2 ? "ok" : margin >= 1 ? "warn" : "bad",
            `<span>Buckles at about <b>${nice(limit / forceU.val())} ${forceU.find(":selected").text()}</b>` +
            (F > 0 ? margin >= 1 ? `, ${nice(margin)} times your load${margin < 2 ? ". Aim for at least 2 times" : ""}` : ", which is less than your load" : "") +
            `. A screw that is only pulled can't buckle.</span>`]);
        checks.push([!(share > 0) ? "info" : share <= 0.8 ? "ok" : share <= 1 ? "warn" : "bad",
            `<span>Whips at about <b>${nice(whip / $("#rot-u").val())} ${$("#rot-u option:selected").text()}</b>` +
            (share > 0 ? share <= 1 ? `. Your speed is ${nice(share * 100)}% of that${share > 0.8 ? "; stay under 80%" : ""}` : ", which is slower than your speed" : "") + ".</span>"]);
    }
    const marks = {ok: "✓", warn: "!", bad: "✗", info: "ℹ"};
    $("#checks").html(checks.map(([level, text]) => `<li class="${level}"><span class="mark">${marks[level]}</span>${text}</li>`).join(""));
    $("#assumed").text(`The limits use the diameter at the bottom of the threads, and assume the ${material.toLowerCase()} yields at ${SCREW_MATERIALS[material].Sy / 1e6} MPa.`)
        .toggle(checks.length > 1);
}
