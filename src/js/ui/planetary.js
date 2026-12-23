let planetaries, motors;

const PART_NAMES = {output: "output shaft", gearbox: "gearbox"};
const partName = weak => PART_NAMES[weak] ?? weak + " stage";
const ratioText = r => +r.toFixed(2) + ":1";
// The name printed on the part, plus its real ratio when that differs
const stageText = s => s.label === ratioText(s.ratio) ? s.label : `${s.label}\u00a0(${+s.ratio.toFixed(2)})`;
const stackText = s => s.stages.map(stageText).join(" → ") + (s.version ? ` (${s.version})` : "");

$(function(){

    // Synchronous, so both lists are filled before calculators.js puts the link's values in
    const load = file => {
        const request = new XMLHttpRequest();
        request.open("GET", "../ref/" + file, false);
        request.send();
        return JSON.parse(request.responseText);
    };
    planetaries = load("planetaries.json");
    motors = load("motors.json");
    for (const name in planetaries) $("#type").append($("<option>").text(name));
    for (const name in motors) $("#motor").append($("<option>").text(name));

    $(document).on("input change", "input, select", update);
    update();

});

function extraText(desired, ratio) {
    const extra = desired / ratio;
    if (Math.abs(extra - 1) < 0.005) return "none";
    return extra > 1 ? extra.toFixed(2) + ":1" : `1:${(1 / extra).toFixed(2)} (OD)`;
}

function update() {
    const type = planetaries[$("#type").val()], spec = motors[$("#motor").val()];
    const desired = parseFloat($("#desired").val()), ilim = parseFloat($("#ilim").val());
    if (!type) {  // a damaged link
        $("#answer, #step-answer table").hide();
        $("#options, #notes").empty();
        return $("#problem").text("Pick a gearbox type.").show();
    }

    const all = allStacks(type), stacks = findStacks(type, desired);
    $("#options").text(type.fixed ? "Sold as complete gearboxes: " + [...new Set(all.map(s => ratioText(s.ratio)))].join(", ")
        : `Stages: ${type.stages.map(s => stageText({...s, ratio: stageRatio(s)})).join(", ")}. Up to ${type.max} stages.`);

    let problem = "";
    if ($("#desired").val() === "") problem = "Fill in the desired ratio.";
    else if (!(desired > 0)) problem = "The desired ratio must be more than 0.";
    else if (!stacks.length) {
        const ratios = all.map(s => s.ratio), max = Math.max(...ratios), min = Math.min(...ratios);
        problem = desired > max ? `The largest ratio this gearbox can make is ${ratioText(max)}.`
            : desired < min ? `The smallest ratio this gearbox can make is ${ratioText(min)}.` : "No gearbox comes close to this ratio.";
    }

    const torque = spec ? motorTorque(spec, ilim) : NaN, checked = torque > 0;
    if (!problem && spec && !checked) problem = `The current limit must be more than the ${spec[2]} A this motor uses to turn itself.`;
    const rows = stacks.map(s => ({...s, ...(checked ? loadMargin(type, s, torque) : {})}));
    const holds = r => r.margin >= type.pass && !r.avoid;
    const level = r => holds(r) ? "ok" : r.margin >= type.pass ? "warn" : "bad", marks = {ok: ["✓", "holds"], warn: ["!", "not recommended"], bad: ["✗", "does not hold"]};
    const mark = r => `<span role="img" aria-label="${marks[level(r)][1]}">${marks[level(r)][0]}</span>`;
    // rounded down, so a margin just under the pass mark doesn't show as the pass mark
    const marginText = m => m < 10 ? (Math.floor(m * 100) / 100).toFixed(2) : nice(m);

    $("#step-answer .load").toggle(checked);
    $("#step-answer tbody").html(rows.map(r => `<tr><td>${ratioText(r.ratio)}</td><td>${stackText(r)}</td><td>${r.stages.length}</td><td>${extraText(desired, r.ratio)}</td>` +
        (checked ? `<td class="${level(r)}">${mark(r)} ${marginText(r.margin)}x <span class="weak">${partName(r.weak)}</span></td>` : "") +
        "</tr>").join(""));
    $("#step-answer table").toggle(rows.length > 0);

    // Answer: the closest gearbox, and if the motor can break it, the closest one that holds
    let answer = "";
    if (rows.length) {
        const best = rows[0], safe = rows.find(holds);
        answer = `Closest: <b>${stackText(best)}</b>, ${ratioText(best.ratio)} overall.`;
        if (checked) {
            const amps = Math.min(Number.isNaN(ilim) ? DEFAULT_ILIM : ilim, spec[3]);
            answer += ` At ${nice(amps)} A, the ${$("#motor").val()} puts up to ${nice(torque * best.ratio)} Nm on the output. `;
            const trouble = best.margin < 1 ? `That is too much for the ${partName(best.weak)}.`
                : best.margin < type.pass ? `That is too close to the limit of the ${partName(best.weak)}.` : "REV advises against two 9:1 stages.";
            answer += holds(best) ? "The gearbox can take it." : `<b>${trouble}</b> ` +
                (safe ? `The closest that holds is <b>${stackText(safe)}</b>, ${ratioText(safe.ratio)}.`
                    : rows.every(r => r.avoid) ? "Every gearbox near this ratio has two 9:1 stages. Put some of the reduction after the gearbox."
                    : "No gearbox near this ratio holds. Lower the current limit or put some of the reduction after the gearbox.");
        }
    }
    $("#answer").html(answer).toggle(answer !== "");
    $("#problem").text(problem).toggle(problem !== "");

    const notes = [];
    if (type.fixed && rows.length) notes.push("AndyMark doesn't list the stages inside each gearbox. The ones shown are worked out from the ratios and ratings.");
    if (rows.some(r => r.avoid))
        notes.push("REV doesn't recommend using two 9:1 stages, with any motor.");
    if (checked) {
        notes.push(type.pass > 1 ? `✓ means a margin of at least ${type.pass}.` : "✓ means a margin of at least 1, because VEX's ratings already include a 1.2 safety factor.");
        if (rows.some(r => r.stages.some(s => s.est))) notes.push("VEX gives no number for its 7:1 and 9:1 stages. These ratings are estimates, on the low side, from its charts.");
        notes.push(type.output ? "Assumes a 1/2\" hex output. Other output shafts can be weaker."
            : type.fixed ? "Uses AndyMark's rated torque for the whole gearbox, not for each stage." : "REV gives no rating for the output shaft, so it isn't checked.");
        notes.push("Shock loads, and sideways loads far out on the shaft, can break a gearbox that passes here. Check the manufacturer's load chart too.");
    }
    $("#notes").html(notes.map(n => `<li>${n}</li>`).join(""));
}
