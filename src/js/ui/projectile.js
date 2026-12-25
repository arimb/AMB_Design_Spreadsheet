// The number fields carrying a mode's class are what that mode computes: read-only, shown as results.
// Anything else it covers (the Rising/Falling row, the drag card the reverse solve doesn't use) is disabled.
function setOutput(els, on) {
    const computed = els.filter("input[type=number]");
    computed.prop("readOnly", on);
    els.find("*").addBack().not(computed).not("option").attr("disabled", on);
}

// Fields that got a starting value in the refactor. Master's pages (version 1 links) left them blank.
const STARTING_VALUES = ["h0", "v0", "th0", "dist", "cd", "diam", "mass", "rotation", "obs_dist", "obs_h"];

$(function(){

    // Old links mean blank for every field they don't list; written back into the link after url_query,
    // so the link keeps meaning the same once it is saved as version 2
    const initialParams = new URLSearchParams(window.location.search);
    const legacyBlanks = isLegacyLink
        ? STARTING_VALUES.filter(id => !initialParams.get(id)).map(id => $("#" + id).val("")) : [];
    // the obstacle was on by default on master
    if (isLegacyLink && !initialParams.get("obs-e")) legacyBlanks.push($("#obs-e").prop("checked", true));
    setTimeout(() => legacyBlanks.forEach(el => el.trigger("change")));

    $("button.preset-card").on("click", function(){
        $("select#mode").val($(this).data("mode")).trigger("change");
    });
    // results of the last mode can be inputs of this one: put them in the link
    $("select#mode").on("change", function(){ if (!linkLoading) saveFields(NEEDS[this.value].map(id => "#" + id).join()); });
    $("button.dir").on("click", function(){
        $("input#hf-dir").prop("checked", $(this).data("rising") === 1).trigger("change");
    });

    $("input, select").on("change", update);
    $("input#h0").trigger("change");

    // re-balance whenever either column changes height (chart resizing with the window, messages, mode)
    const observer = new ResizeObserver(() => requestAnimationFrame(balanceColumns));
    document.querySelectorAll("div.inputs, div.side").forEach(col => observer.observe(col));

});

// a field's value in SI units
const si = id => parseFloat($("#" + id).val() * $("#" + id + "-u").val());
const show = (id, value, digits) => $("#" + id).val(+(value / ($("#" + id + "-u").val() || 1)).toFixed(digits));
// same operation order as master, so rounded results match old links exactly
const toRad = a => a * Math.PI/180, toDeg = a => a * 180/Math.PI;
// an SI length or speed as text in the units of field `id`, e.g. "4.67 ft"
const say = (id, value) => `${+(value / $("#" + id + "-u").val()).toFixed(2)} ${$("#" + id + "-u option:selected").text()}`;
const sayAngle = a => `${+Math.abs(toDeg(a)).toFixed(1)}° ${a < 0 ? "down" : "up"}`;

const NEEDS = {
    1: ["h0", "v0", "th0", "dist"],
    2: ["h0", "v0", "th0", "hf"],
    3: ["h0", "dist", "hf", "thf"],
};
const FILL_HINTS = {
    1: "Fill in the launch (step 2) and the target distance (step 3). The height and angle at the target are worked out.",
    2: "Fill in the launch (step 2), the target height, and whether the shot is rising or falling there (step 3). The distance is worked out.",
    3: "Fill in the launch height (step 2) and the target's distance, height and arrival angle (step 3). The launch speed and angle are worked out.",
};
const LABELS = {h0: "launch height", v0: "launch speed", th0: "launch angle", dist: "target distance", hf: "target height",
    thf: "target angle", cd: "drag coefficient", diam: "ball diameter", mass: "ball mass", rotation: "backspin"};

let chart = null;

// Two columns: cards 4 and 5 go under the answer, in that order, when that makes the page shorter.
// One column (CSS, max-width 800px): all cards stay in step order. Cards move only when the best choice
// beats the current one by a margin, so the layout doesn't flip back and forth or pull the cursor out of a field.
function balanceColumns() {
    // an error hides the chart; moving the cards for that would pull the cursor out of the field being fixed
    if ($("main").hasClass("bad-inputs")) return;
    const left = document.querySelector("div.inputs"), right = document.querySelector("div.side");
    const cards = [document.getElementById("drag"), document.getElementById("obstacle")];
    const current = cards.filter(c => c.parentElement === right).length;
    let k = 0;
    if (!matchMedia("(max-width: 800px)").matches) {
        const outer = el => { const s = getComputedStyle(el); return el.getBoundingClientRect().height + parseFloat(s.marginTop) + parseFloat(s.marginBottom); };
        const size = cards.map(outer);
        const sum = n => size.slice(2 - n).reduce((s, x) => s + x, 0);  // the last n cards
        // column heights with nothing moved, then the page height for each choice
        const left0 = left.getBoundingClientRect().height + sum(current), right0 = right.getBoundingClientRect().height - sum(current);
        const page = n => Math.max(left0 - sum(n), right0 + sum(n));
        k = [0, 1, 2].reduce((best, n) => page(n) < page(best) ? n : best, 0);
        if (page(k) > page(current) - 20) k = current;
    }
    if (k === current) return;
    cards.forEach((c, i) => (i >= 2 - k ? right : left).appendChild(c));
}

// what each mode works out
const OUTPUTS = {1: ".target-height-driven", 2: ".target-distance-driven", 3: ".initial-driven"};

function update(){
    const mode = $("select#mode").val();
    let h0, output = {traj: [], reached: false}, answer = "", problem = "", hit = false;
    const last = () => output.traj[output.traj.length - 1];
    const dragOn = $("input#drag-e").prop("checked") && mode !== "3";
    const drag = () => dragOn ? {
        cd: parseFloat($("input#cd").val()), r: si("diam")/2, m: si("mass"), w: si("rotation")
    } : null;
    const apex = () => Math.max(...output.traj.map(p => p[1]));
    $("input#dist, input#hf").css("background-color", "");

    const inputs = $(".initial-driven, .target-height-driven, .target-distance-driven").not(OUTPUTS[mode]);
    setOutput(inputs, false);
    setOutput($(OUTPUTS[mode]), true);

    // which card is chosen, what to fill in, and which of those are still empty
    $("button.preset-card").each(function(){ $(this).toggleClass("selected", String($(this).data("mode")) === mode).attr("aria-pressed", String($(this).data("mode")) === mode); });
    $("#fill-hint").text(FILL_HINTS[mode]);
    $("button.dir").each(function(){ const on = ($(this).data("rising") === 1) === $("input#hf-dir").prop("checked"); $(this).toggleClass("selected", on).attr("aria-pressed", on); });
    const needs = NEEDS[mode].concat(dragOn ? ["cd", "diam", "mass", "rotation"] : []);
    const missing = needs.filter(id => $("#" + id).val() === "");
    $("input[type=number]").removeClass("need");
    missing.forEach(id => $("#" + id).addClass("need"));
    $("#drag-off").toggle(mode === "3");

    // switched-off cards grey out their fields (mode 3 already disables the whole drag card)
    if (mode !== "3")
        $("#drag .field:not(.enable)").find("input, select").attr("disabled", !$("input#drag-e").prop("checked"));
    const obstacle = $("input#obs-e").prop("checked");
    $("#obstacle .field:not(.enable)").find("input, select").attr("disabled", !obstacle);

    $("#diam, #diam-u").prop("disabled", !(obstacle || dragOn));  // the obstacle needs the ball's size too

    if (!inputsOk("input[type=number][readonly]")) return;

    switch (mode) {
        case "1": { // Find Target Values by Target Distance
            const d = si("dist");
            output = simulate(si("h0"), si("v0"), toRad(parseFloat($("input#th0").val())), x => x[0] >= d, drag());

            // reached = got to the target distance before the ground; then read it exactly at d
            if (output.reached && endAt(output.traj, 0, d) && last()[1] > -1e-6) {
                hit = true;
                show("hf", last()[1], 3);
                show("thf", toDeg(Math.atan2(last()[3], last()[2])), 2);
                answer = `At ${say("dist", d)} out, the shot is <b>${say("hf", last()[1])}</b> high, heading <b>${sayAngle(Math.atan2(last()[3], last()[2]))}</b>.`;
            } else {
                $("input#hf, input#thf").val("");
                $("input#dist").css("background-color", "#bd2d2d");
                problem = `Out of range: the shot lands ${say("dist", last()[0])} out, before the target at ${say("dist", d)}.`;
            }
            break;
        }
        case "2": { // Find Target Values by Target Height
            const hf = si("hf");
            const rising = $("input#hf-dir").prop("checked");
            h0 = si("h0");
            output = simulate(h0, si("v0"), toRad(parseFloat($("input#th0").val())),
                rising ? (x, v) => v[1] >= 0 && x[1] >= hf : (x, v) => v[1] <= 0 && x[1] <= hf, drag());

            // the last step must cross the target height (falling to a height above the apex stops at the apex)
            if (output.reached && endAt(output.traj, 1, hf)) {
                hit = true;
                show("dist", last()[0], 3);
                show("thf", toDeg(Math.atan2(last()[3], last()[2])), 2);
                answer = `The shot is ${say("hf", hf)} high while ${rising ? "rising" : "falling"} <b>${say("dist", last()[0])}</b> out, heading <b>${sayAngle(Math.atan2(last()[3], last()[2]))}</b>.`;
            } else {
                $("input#dist, input#thf").val("");
                $("input#hf").css("background-color", "#bd2d2d");
                problem = rising && h0 >= hf ? `The shot starts ${h0 > hf ? "above" : "at"} ${say("hf", hf)}, so it never reaches it while rising. Pick Falling.`
                    : `The shot never gets up to ${say("hf", hf)}: its highest point is ${say("hf", apex())}.`;
            }
            break;
        }
        case "3": { // Find Initial Values
            const d = si("dist"), hf = si("hf"), thetaf = toRad(parseFloat($("input#thf").val()));
            h0 = si("h0");
            const launch = solveLaunch(h0, d, hf, thetaf);
            if (launch) output = simulate(h0, launch.v0, launch.theta0, x => x[0] >= d, null);

            // the shot must also stay above the ground all the way to the target
            if (launch && output.reached && endAt(output.traj, 0, d)) {
                hit = true;
                show("v0", launch.v0, 2);
                show("th0", toDeg(launch.theta0), 2);
                answer = `Launch at <b>${say("v0", launch.v0)}</b>, <b>${sayAngle(launch.theta0)}</b>.`;
            } else {
                $("input#v0, input#th0").val("");
                if (NEEDS[3].every(id => $("#" + id).val() !== "") && d > 0) {
                    $("input#hf").css("background-color", "#bd2d2d");
                    const line = Math.atan((hf - h0)/d);
                    problem = !launch ? `No shot arrives at ${sayAngle(thetaf)}: it must arrive below the straight line from launch to target (${sayAngle(line)}). Try a lower target angle.`
                        : "That launch hits the floor before the target.";
                }
            }
            break;
        }
    }

    if (missing.length) $("input#dist, input#hf").css("background-color", "");  // nothing to judge yet
    if (missing.length) problem = `Fill in the ${missing.map(id => LABELS[id]).join(", ")}.`;

    // Obstacle clearance
    const obsX = si("obs_dist"), obsH = si("obs_h");
    const obsSet = obstacle && obsX >= 0 && obsH >= 0 && output.traj.length > 1;
    const noSize = $("#diam").val() === "";
    let y = obsSet ? heightAt(output.traj, obsX) : null;
    if (y !== null && !noSize) y -= si("diam")/2;  // the bottom of the ball
    if (y === null) $("input#obs_clear").val("");
    else show("obs_clear", y - obsH, 2);
    if (obsSet && hit) {
        answer += y === null ? " The obstacle is past the target."
            : y >= obsH ? ` It <span class="ok">clears the obstacle by ${say("obs_clear", y - obsH)}</span>.`
            : ` It <span class="bad">hits the obstacle, ${say("obs_clear", obsH - y)} below its top</span>.`;
        if (y !== null && noSize) answer += " The ball's size isn't counted: fill in the ball diameter (step 4).";
    }

    $("#recommendation").html(missing.length ? "" : answer).toggle(!missing.length && answer !== "");
    $("#problem").text(problem).toggle(problem !== "");

    drawGraph(output.traj, hit, obstacle && obsX >= 0 && obsH >= 0 ? [obsX, obsH] : null);
}

function drawGraph(traj, hit, obs) {
    const unit = $("select#h0-u").val(), unitText = $("select#h0-u option:selected").text();
    if (traj.length < 2) {
        $("canvas#graph").hide();
        return;
    }
    $("canvas#graph").show();
    // equal scales on both axes, so the picture has the shot's real shape
    const max = Math.max(...traj.map(p => p[0]), ...traj.map(p => p[1]), obs ? obs[0] : 0, obs ? obs[1] : 0) / unit;
    const end = traj[traj.length - 1];
    const w = max * 0.01;
    const datasets = [{
        type: "line",
        // real x values (not rounded labels, which made steep parts a staircase); every 10th point is plenty
        data: traj.filter((p, i) => i % 10 === 0 || i === traj.length - 1).map(p => ({x: p[0] / unit, y: p[1] / unit})),
        borderColor: "black",
        pointRadius: 0
    }];
    if (obs) datasets.push({
        type: "line",
        data: [{x: obs[0]/unit - w, y: obs[1]/unit}, {x: obs[0]/unit + w, y: obs[1]/unit}],
        borderColor: "#c62828",
        backgroundColor: "rgba(198, 40, 40, 0.35)",
        fill: "origin",
        pointRadius: 0
    });
    if (hit) datasets.push({
        type: "scatter",
        data: [{x: end[0] / unit, y: end[1] / unit}],
        backgroundColor: "#2e9e44",
        pointRadius: 6
    });
    const axis = (text, extra) => ({type: "linear", min: 0, max, ticks: {stepSize: 0.5}, title: {display: true, text}, ...extra});
    const options = {
        responsive: true,
        aspectRatio: 1,
        animation: {duration: 0},
        plugins: {legend: {display: false}, tooltip: {enabled: false}},
        scales: {
            // the bottom axis is the floor
            x: axis(`Distance (${unitText})`, {position: "bottom", grid: {borderColor: "#6b4f2a", borderWidth: 3}}),
            y: axis(`Height (${unitText})`, {position: "left"}),
        }
    };
    // update in place: rebuilding the canvas on every keystroke made the page flicker
    if (chart) {
        chart.data.datasets = datasets;
        chart.options = options;
        chart.update("none");
    } else {
        chart = new Chart("graph", {data: {datasets}, options});
    }
}
