let motors;
let wf, Ts, If, Is, eff;  // whole-drivetrain motor model, set by readMotor()

const KP_RESPONSE = 0.1;  // s: wheel kP chosen to fix a speed error in about this long
const PATH_RESPONSE = 0.2;  // s: path kP chosen to fix a path error in about this long
const MIN_SLIP_NOTICE = 0.1;  // s: shorter slips at the start aren't worth a warning
const TIPSO = { width: null, maxWidth: 300, background: "#1d2621", color: "#fff", speed: 200 };  // same as calculators.js

$(function(){
    const num = sel => toNumber($(sel).val());

    // Read before calculators.js rewrites the URL (it adds "?=" for the title)
    const initialParams = new URLSearchParams(window.location.search);
    // Follow the recommended ratio until the student picks their own
    let followRecommendation = !initialParams.get("rat");
    // Old links (no v=) mean the old page's defaults for whatever they don't list (see CLAUDE.md);
    // re-triggered after url_query so they get written into the link
    const legacyDefaults = [];
    if (isLegacyLink) {
        for (const [id, val] of Object.entries({ ilim: "", slim: "", cofs: "1.1", cofk: "1.0", tmax: "4", dist: "" }))
            if (!initialParams.get(id)) legacyDefaults.push($("#" + id).val(val));
        // the old page took up to three gear stages (g1a : g1b ...), each blank stage counting as 1:1
        if (followRecommendation) {
            let r = 1;
            for (const i of [1, 2, 3])
                r *= toNumber(initialParams.get(`g${i}b`), 1) / toNumber(initialParams.get(`g${i}a`), 1);
            legacyDefaults.push($("#rat").val(+r.toPrecision(6)));
            followRecommendation = false;
        }
    }

    let ratioChart, simChart, powerChart, pending, graphData = null;
    function schedule() {
        clearTimeout(pending);
        pending = setTimeout(recompute, 30);
    }

    // ---- Motor ----
    $("#motor").on("change", function(){
        const m = motors && motors[this.value];
        if (m) {
            $("#mot_wf").val(m[0]);
            $("#mot_ts").val(m[1]);
            $("#mot_ts-u").val($("#mot_ts-u").children()[0].value).data("unit-factor", $("#mot_ts-u").val());
            $("#mot_if").val(m[2]);
            $("#mot_is").val(m[3]);
        }
        $("input.motor-prop").prop("readOnly", !!m); $("select.motor-prop").prop("disabled", !!m);  // preset specs show as results
        $("#motor-specs").prop("open", !m);
        if (!m) $(".motor-prop").trigger("change");  // store Custom's starting specs so the link doesn't depend on the motor picked before
    });
    const request = new XMLHttpRequest();
    request.open("GET", "../ref/motors.json", false);
    request.send();
    motors = JSON.parse(request.responseText);
    for (const name of Object.keys(motors).reverse())
        $("#motor").prepend(`<option>${name}</option>`);
    $("#motor").val(Object.keys(motors)[0]).trigger("change");

    // ---- Ratio ----
    function setRatio(r) {
        if (!(r > 0)) return;
        followRecommendation = false;
        $("#rat").val(fmtR(r)).trigger("change");
    }
    $("#rat").on("input", () => { followRecommendation = false; });
    $("#use-recommended").on("click", () => { followRecommendation = true; schedule(); });

    $("main").on("change", "input, select", schedule);
    $("#stop-type").on("change", function(){ $("#stop-method-field").toggle(this.value !== "No Stop"); fitLabels(); });
    // hovering is mirrored into the other graph, so leaving either one clears both tooltips
    $("#sim-graph, #power-graph").on("mouseleave", () => {
        for (const c of [simChart, powerChart]) {
            if (!c) continue;
            c.setActiveElements([]);
            c.tooltip.setActiveElements([], { x: 0, y: 0 });
            c.update();
        }
    });

    // ---- Labels: one column per card so inputs line up ----
    function fitLabels() {
        $("div.form").each((i, form) => {
            const labels = $(form).find("div.field > label:first-child").css("width", "");
            const w = Math.max(0, ...labels.map((j, l) => l.scrollWidth).get());
            if (w) labels.css("width", w + "px");
        });
    }
    $("details").on("toggle", fitLabels);
    $(window).on("resize", fitLabels);
    $("span.tip").on("focus", function(){ $(this).tipso("show"); }).on("blur", function(){ $(this).tipso("hide"); });

    // ---- Calculation ----
    function showMessage(html) {
        $("#recommendation").html(html);
        $("#checks").empty();
    }

    function recompute() {
        readMotor();
        const tmax = num("#tmax"), dist = num("#dist");
        if (!(wf > 0 && Ts > 0 && Is > If && If >= 0))
            return showMessage("Fill in the motor specs (under <b>Motor specs</b>) to see results.");
        if (!(num("#weight") > 0 && num("#wheel_diam") > 0 && dist > 0 && num("#vrest") > 0 && eff > 0 && tmax > 0 && num("#dt") > 0))
            return showMessage("Fill in a weight, wheel size, distance, voltage and efficiency above zero to see results.");

        // Sweep wide, then zoom to the ratios near the fastest one
        const sweep = (lo, hi, steps) => Array.from({ length: steps + 1 }, (_, i) => {
            const ratio = lo * Math.pow(hi / lo, i / steps);
            return { ratio, time: simulate(ratio).time };
        });
        let lo = 1.5, hi = 40, sw = sweep(lo, hi, 30);
        let fastest = Math.min(...sw.map(s => s.time));
        if (Number.isFinite(fastest)) {
            const near = sw.filter(s => s.time <= 2 * fastest).map(s => s.ratio);
            [lo, hi] = [Math.max(1, Math.min(...near) / 1.3), Math.max(...near) * 1.3];
            sw = sweep(lo, hi, 50);
            fastest = Math.min(...sw.map(s => s.time));
        }
        graphData = { sw, lo, hi, fastest, tmax };

        let rec = null;
        if (Number.isFinite(fastest)) {
            const best = sw.find(s => s.time === fastest);
            const band = sw.filter(s => s.time <= fastest * 1.05).map(s => s.ratio);  // within 5% of the fastest
            rec = { best: best.ratio, min: Math.min(...band), max: Math.max(...band) };
            $("#recommendation").html(`Recommended gear ratio: about <b>${fmtR(rec.best)}:1</b>` +
                (fmtR(rec.max) > fmtR(rec.min) ? `. Anything from ${fmtR(rec.min)}:1 to ${fmtR(rec.max)}:1 is within 5% as fast.` : "."));
        } else {
            $("#recommendation").html(`<b>No gear ratio covers the distance within ${tmax} s.</b> Check the robot weight and motors, or raise the max sim. time under <b>Advanced: simulation</b>.`);
        }
        if (rec && followRecommendation)
            $("#rat").val(fmtR(rec.best));
        $("#use-recommended").css("visibility", !followRecommendation && rec ? "" : "hidden");

        const ratio = num("#rat");
        if (!(ratio > 0)) {
            drawRatioGraph(rec, ratio, Infinity);
            $("#checks").html('<li class="info"><span class="mark">ℹ</span>Enter a gear ratio to check it.</li>');
            return;
        }

        const sim = simulate(ratio);
        const brownout = num("#brownout") || 6.75;  // roboRIO 2 default
        const distU = $("#dist-u option:selected").text();
        const limit = num("#ilim");
        const checks = [];
        checks.push(Number.isFinite(sim.time)
            ? { level: "ok", text: `Covers ${nice(dist)} ${distU} in ${sim.time.toFixed(2)} s` +
                ($("#stop-type").val() !== "No Stop" ? ", including stopping" : "") }
            : { level: "bad", text: `Doesn't cover ${nice(dist)} ${distU} within ${tmax} s` });
        if (rec && Number.isFinite(sim.time) && (ratio < rec.min * 0.999 || ratio > rec.max * 1.001))
            checks.push({ level: "warn", text: `${(sim.time - fastest).toFixed(2)} s slower than the recommended ${fmtR(rec.best)}:1. ` +
                (ratio < rec.min ? "A smaller ratio has a higher top speed, but the robot takes longer to get going." : "A bigger ratio gets going quickly, but its top speed is too low for this distance.") });
        // wheels skidding while braking is expected; only slip while speeding up wastes battery
        const slipEnd = sim.slip.slice(0, sim.brakeStart).lastIndexOf(true), slipTime = slipEnd >= 0 ? sim.t[slipEnd] : 0;
        if (slipTime >= MIN_SLIP_NOTICE)
            checks.push({ level: "warn", text: `The wheels spin on the carpet for the first ${slipTime.toFixed(2)} s, wasting battery. ` +
                `A stator current limit of about ${Math.floor(sim.pushCurrent)} A per motor would stop that.` });
        else
            checks.push({ level: "ok", text: (slipTime > 0 ? "The wheels keep their grip, apart from a brief slip at the start" : "The wheels keep their grip the whole way") +
                (limit > 0 && limit < sim.pushCurrent ? `, thanks to your ${limit} A stator current limit` : "") });
        checks.push(sim.minBattery < brownout
            ? { level: "bad", text: `The battery dips to ${sim.minBattery.toFixed(1)} V. Below ${brownout} V the roboRIO browns out and cuts power to the motors. Set or lower the supply current limit.` }
            : { level: "ok", text: `The battery stays above ${sim.minBattery.toFixed(1)} V, so no brownouts` });
        const marks = { ok: "✓", warn: "⚠", bad: "✗", info: "ℹ" };
        $("#checks").html(checks.map(c => `<li class="${c.level}"><span class="mark">${marks[c.level]}</span>${c.text}</li>`).join(""));

        $("#free_speed").removeData("full-val").val(nice(sim.freeSpeed));
        $("#push_current").val(nice(sim.pushCurrent));
        $("#sprint_time").val(Number.isFinite(sim.time) ? sim.time.toFixed(2) : "");
        $("#min_volt").val(sim.minBattery.toFixed(1));

        showFeedforward(ratio);
        drawRatioGraph(rec, ratio, sim.time);
        drawSimGraph(sim, limit, brownout);
    }

    // ---- Feedforward + PID: V = kS + kV·speed + kA·acceleration, from the motor model at this ratio ----
    function showFeedforward(ratio) {
        const r = num("#wheel_diam") / 2 * num("#wheel_diam-u");
        const m = num("#weight") * num("#weight-u");
        const sel = $("#ff-u option:selected")[0], name = sel.dataset.name;
        const u = sel.value === "motor" ? 2 * Math.PI * r / ratio : +sel.value;  // m/s per display unit/s
        const lin = sel.value === "motor" ? "m" : name;  // path followers work in distance, not motor turns
        const kV = 12 * ratio / (wf * r) * u;  // 12 V spins the motors at free speed
        const kA = 12 * m * r / (Ts * eff * ratio) * u;  // 12 V on every motor gives stall torque
        const rows = [
            ["kV", `${nice(kV)} V per ${name}/s`, "Voltage per unit of speed"],
            ["kA", `${nice(kA)} V per ${name}/s²`, "Voltage per unit of acceleration"],
            ["Wheel kP", `${nice(kA / KP_RESPONSE)} V per ${name}/s`, `Speed loop on each motor controller. Fixes a speed error in about ${KP_RESPONSE} s. kI = kD = 0`],
            ["Path kP", `${nice(1 / PATH_RESPONSE)} ${lin}/s per ${lin}`, `Path-following translation controller (PathPlanner, Choreo): extra speed per unit of distance off the path, chosen to fix a path error in about ${PATH_RESPONSE} s. Use the same number for rotation (rad/s per rad). kI = kD = 0`]
        ];
        $("#ff-table").html(rows.map(([k, v, why]) => `<tr><th>${k}</th><td>${v}</td><td><span class="tip tipso-nounderline" tabindex="0" data-tipso="${why}">ⓘ</span></td></tr>`).join(""));
        $("#ff-table [data-tipso]").tipso(TIPSO).on("focus", function(){ $(this).tipso("show"); }).on("blur", function(){ $(this).tipso("hide"); });
    }

    // ---- Graphs ----
    const GREEN = "#2e9e44", RED = "#c62828", BLUE = "#1f5fbf", ORANGE = "#e08600";
    // Log axes: label only 1, 2, 5 × 10^n so the ticks stay readable
    const logTick = v => { const m = v / 10 ** Math.floor(Math.log10(v) + 1e-9); return [1, 2, 5].some(k => Math.abs(m - k) < 1e-6) ? v : ""; };

    function drawRatioGraph(rec, ratio, time) {
        if (!graphData) return;
        const { sw, lo, hi, fastest, tmax } = graphData;
        const minR = ratio > 0 ? Math.min(lo, ratio / 1.2) : lo, maxR = ratio > 0 ? Math.max(hi, ratio * 1.2) : hi;
        const pts = sw.map(s => ({ x: s.ratio, y: Number.isFinite(s.time) ? s.time : null }));
        const band = rec ? pts.filter(pt => pt.x >= rec.min * (1 - 1e-9) && pt.x <= rec.max * (1 + 1e-9)) : [];
        const yMax = (Number.isFinite(fastest) ? Math.min(tmax, 2 * fastest) : tmax) * 1.05;
        const datasets = [
            { label: "Time", data: pts, borderColor: "#333", borderWidth: 2, pointRadius: 0, spanGaps: false },
            { label: "Recommended", data: band, borderColor: GREEN, borderWidth: 6, pointRadius: 0, fill: "origin", backgroundColor: "rgba(46,158,68,0.2)" }
        ];
        if (ratio > 0) {
            datasets.push({ label: "Your ratio", data: [{ x: ratio, y: 0 }, { x: ratio, y: yMax }], borderColor: RED, borderDash: [5, 5], pointRadius: 0 });
            if (Number.isFinite(time) && time <= yMax)
                datasets.push({ label: "Your ratio", data: [{ x: ratio, y: time }], borderColor: RED, backgroundColor: RED, pointRadius: 6, showLine: false });
        }
        if (ratioChart) ratioChart.destroy();
        ratioChart = new Chart("ratio-graph", {
            type: "line",
            data: { datasets },
            options: {
                animation: { duration: 0 },
                interaction: { mode: "nearest", axis: "x", intersect: false },
                onClick: (e, _, chart) => setRatio(chart.scales.x.getValueForPixel(e.x)),
                scales: {
                    x: { type: "logarithmic", min: minR, max: maxR, title: { display: true, text: "Gear ratio (X:1)" },
                        ticks: { autoSkip: false, maxRotation: 0, callback: logTick } },
                    y: { min: 0, max: yMax, ticks: { includeBounds: false }, title: { display: true, text: "Sprint time (s)" } }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: { filter: item => item.datasetIndex === 0, displayColors: false,
                        callbacks: { title: items => `${fmtR(items[0].parsed.x)}:1`, label: item => `${item.parsed.y.toFixed(2)} s (click to use)` } }
                }
            }
        });
    }

    // Lines the student hid by clicking the shared legend; kept across recalculations
    const hiddenLines = new Set();

    function drawSimGraph(sim, limit, brownout) {
        const du = num("#dist-u"), dName = $("#dist-u option:selected").text() === "meters" ? "m" : "ft";
        const n = Math.max(1, num("#mot_num"));
        const step = Math.max(1, Math.ceil(sim.t.length / 400));
        const ts = sim.t.filter((_, i) => i % step === 0);
        // every line has a point at each sampled time, so both graphs' hover index means the same moment
        const series = (arr, f) => ts.map((t, j) => ({ x: t, y: f(arr[j * step], j * step) }));
        const flat = y => ts.map(x => ({ x, y }));
        const overlay = (pts, on) => pts.map((p, j) => ({ x: p.x, y: on(p.y, j * step) ? p.y : null }));
        // the first step is an artifact of the inrush calculation: start these lines at the next plotted value
        const fromNext = pts => { if (pts.length > 1) pts[0].y = pts[1].y; return pts; };
        // group: the legend entry that shows or hides this line
        const line = (label, data, color, yAxisID, extra) => ({ label, group: label, data, borderColor: color, backgroundColor: color, borderWidth: 2, pointRadius: 0, yAxisID, ...extra });
        const thick = { borderWidth: 5, spanGaps: false, order: -1, tooltip: false };  // overlays draw on top
        const dashed = pattern => ({ borderDash: pattern, borderWidth: 1, tooltip: false });  // reference lines, not data
        const units = { Position: dName, Goal: dName, Speed: `${dName}/s`, Acceleration: `${dName}/s²`,
            "Current per motor": "A", "Current limit": "A", "Battery voltage": "V", "Brownout voltage": "V" };

        const speed = series(sim.v, v => v / du);
        const battery = fromNext(series(sim.battery, v => v));
        const motion = [
            line("Position", series(sim.x, x => x / du), BLUE, "y"),
            line("Goal", flat(num("#dist")), BLUE, "y", { group: "Position", ...dashed([6, 4]), borderWidth: 2 }),
            line("Speed", speed, GREEN, "yv"),
            // a plotted point slips if any step it stands for slipped; the first also covers the ~10 inrush steps after launch
            line("Wheels slipping", overlay(speed, (v, i) => sim.slip.slice(i, i + Math.max(step, i ? 0 : 10)).includes(true)), "#333", "yv", { group: "Speed", ...thick }),
            line("Acceleration", fromNext(series(sim.a, a => a / du)), "#7e2f8e", "ya")
        ];
        const power = [
            line("Current per motor", fromNext(series(sim.current, c => c / n)), ORANGE, "y"),
            line("Battery voltage", battery, "magenta", "yb"),
            line("Browned out", overlay(battery, v => v < brownout), RED, "yb", { group: "Battery voltage", ...thick }),
            line("Brownout voltage", flat(brownout), "magenta", "yb", { group: "Battery voltage", ...dashed([6, 4]) })
        ];
        if (limit > 0)
            power.push(line("Current limit", flat(limit), ORANGE, "y", { group: "Current per motor", ...dashed([2, 3]) }));
        for (const d of [...motion, ...power]) d.hidden = hiddenLines.has(d.group);

        const charts = () => [simChart, powerChart];
        // hovering either graph shows the same moment in both
        function syncHover(e, active, chart) {
            const other = charts().find(c => c !== chart);
            if (!other) return;
            const idx = active.length ? active[0].index : null;
            const els = idx === null ? [] : other.data.datasets
                .map((d, datasetIndex) => ({ datasetIndex, index: idx }))
                .filter(el => other.isDatasetVisible(el.datasetIndex) && other.data.datasets[el.datasetIndex].data[idx]?.y != null);
            other.setActiveElements(els);
            other.tooltip.setActiveElements(els, { x: e.x, y: other.chartArea.top });
            other.update();
        }
        const AXIS_W = 60;  // fixed axis widths so the two stacked plots line up
        const side = (position, text, color, extra) => ({ position, title: { display: true, text, color }, afterFit: a => { a.width = AXIS_W; }, ...extra });
        const options = (scales, xTitle) => ({
            aspectRatio: 4,  // full-width card, two graphs stacked
            animation: { duration: 0 },
            interaction: { mode: "index", intersect: false },
            onHover: syncHover,
            scales: { x: { type: "linear", min: 0, max: ts[ts.length - 1], title: { display: xTitle, text: "Time (s)" }, ticks: { maxRotation: 0 } }, ...scales },
            plugins: {
                legend: { display: false },  // one shared HTML legend above both graphs
                tooltip: { filter: item => item.parsed.y !== null && item.dataset.tooltip !== false,
                    callbacks: { title: items => `t = ${items[0].parsed.x.toFixed(2)} s`,
                    label: item => `${item.dataset.label}: ${formatValue(item.parsed.y, 2)} ${units[item.dataset.label]}` } }
            }
        });

        // grey dashed line where braking starts, drawn by a plugin so it needs no data points (hover uses point indexes)
        const tStop = sim.brakeStart !== undefined ? sim.t[sim.brakeStart] : null;
        const stopMarker = { id: "stopMarker", afterDatasetsDraw(chart) {
            if (tStop === null) return;
            const { ctx, chartArea: { top, bottom }, scales: { x } } = chart, px = x.getPixelForValue(tStop);
            ctx.save();
            ctx.strokeStyle = ctx.fillStyle = "#666";
            ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, bottom); ctx.stroke();
            if (chart.canvas.id === "sim-graph") { ctx.textAlign = "right"; ctx.font = "12px sans-serif"; ctx.fillText("Braking starts", px - 4, top + 12); }
            ctx.restore();
        } };

        if (simChart) simChart.destroy();
        simChart = new Chart("sim-graph", {
            type: "line",
            plugins: [stopMarker],
            data: { datasets: motion },
            options: options({
                y: side("left", `Position (${dName})`, BLUE, { min: 0 }),
                yv: side("right", `Speed (${dName}/s)`, GREEN, { min: 0, grid: { drawOnChartArea: false } }),
                ya: side("right", `Acceleration (${dName}/s²)`, "#7e2f8e", { grid: { drawOnChartArea: false } })
            }, false)
        });
        if (powerChart) powerChart.destroy();
        powerChart = new Chart("power-graph", {
            type: "line",
            plugins: [stopMarker],
            data: { datasets: power },
            options: options({
                y: side("left", "Current per motor (A)", ORANGE, { suggestedMin: 0 }),
                yb: side("right", "Battery (V)", "magenta", { min: 0, suggestedMax: 13, grid: { drawOnChartArea: false } }),
                // empty axis outside the battery one, standing in for the top graph's acceleration axis so the plots line up
                ypad: { position: "right", ticks: { display: false }, grid: { display: false, drawBorder: false }, afterFit: a => { a.width = AXIS_W; } }
            }, true)
        });

        // Shared legend: one entry per group, toggling that group's lines in both graphs
        const entries = [...motion, ...power].filter(d => d.label === d.group);
        $("#sim-legend").html(entries.map(d => `<span class="item${hiddenLines.has(d.group) ? " off" : ""}" data-group="${d.group}"><i style="background:${d.borderColor}"></i>${d.label}</span>`).join(""));

        $("#slip-note").html("<b style=\"color:#333\">Thick black</b> on the speed line: the wheels are spinning on the carpet. " +
            `<b style="color:${RED}">Thick red</b> on the battery line: below the ${brownout} V brownout voltage, where the roboRIO cuts power to the motors. ` +
            "Dashed lines: the goal distance and the brownout voltage" + (limit > 0 ? ". Dotted line: your current limit." : ".") +
            (tStop !== null ? ` Grey dashed line: braking starts at ${tStop.toFixed(2)} s.` : ""));
    }
    $("#sim-legend").on("click", "span.item", function(){
        const group = this.dataset.group, hide = !hiddenLines.has(group);
        hide ? hiddenLines.add(group) : hiddenLines.delete(group);
        $(this).toggleClass("off", hide);
        for (const chart of [simChart, powerChart]) {
            chart.data.datasets.forEach((d, i) => { if (d.group === group) chart.setDatasetVisibility(i, !hide); });
            chart.update();
        }
    });

    // ---- Start-up: after calculators.js has restored any URL state ----
    setTimeout(() => {
        legacyDefaults.forEach(el => el.trigger("change"));
        if (isLegacyLink) applyLegacyMotorSpecs(initialParams);
        $("#stop-method-field").toggle($("#stop-type").val() !== "No Stop");
        fitLabels();
        schedule();
    });
});

function readMotor() {
    const n = $("#mot_num").val();
    wf = $("#mot_wf").val() * (Math.PI / 30);
    Ts = $("#mot_ts").val() * $("#mot_ts-u").val() * n;
    eff = $("#eff").val() / 100;
    If = $("#mot_if").val() * n;
    Is = $("#mot_is").val() * n;
}

// Straight-line sprint at full power, with battery sag, current limit and wheel slip. SI units throughout.
function simulate(ratio) {
    const xmax = $("#dist").val() * $("#dist-u").val();
    const tmax = $("#tmax").val();
    const dt = $("#dt").val() / 1000;

    const Vrest = parseFloat($("#vrest").val());
    const Rtot = $("#resistance").val() / 1000;
    const Imax = $("#ilim").val() ? $("#ilim").val() * $("#mot_num").val() : Infinity;
    const Isupply = $("#slim").val() ? $("#slim").val() * $("#mot_num").val() : Infinity;
    const Pmax = Isupply < Infinity ? Math.max(0, Isupply * (Vrest - Rtot * Isupply)) : Infinity;  // motor power the battery gives at the supply limit
    const dVrate = $("#vramp").val() ? $("#vramp").val() : 1200;  // V/s

    const m = $("#weight").val() * $("#weight-u").val();
    const r = $("#wheel_diam").val() / 2 * $("#wheel_diam-u").val();
    const mu_s = $("#cofs").val() * ($("#driven_weight").val() / 100);
    const mu_k = $("#cofk").val() * ($("#driven_weight").val() / 100);

    const km = Ts / (Is - If);
    const ke = 12 / wf;
    const R = 12 / (Is - If);
    const L = 1e-4;  // [H], approximately
    const Tslip_s = 9.8 * m * mu_s * r;
    const Tslip_k = 9.8 * m * mu_k * r;
    const vmax = wf / ratio * r;
    const stopAtEnd = $("#stop-type").val() !== "No Stop";
    const stopAfter = $("#stop-type").val() === "Stop After";  // old links only: full power past the distance, then stop
    const method = $("#stop-method").val();
    const stopped = s => s.v < 0.1;

    // One time step of state s = { x, v, a, V, Vbus, I, Ibatt, slip }. While braking the motors are shorted (Brake),
    // disconnected (Coast, so only the motors' own friction slows the robot) or given full reverse voltage (Reverse).
    function step(s, braking, h = dt) {
        const connected = !(braking && method === "Coast");
        const emf = s.v * ratio / r * ke;
        // the controller gives the motors duty·Vbus and takes duty·I from the battery, so Vbus = Vrest - Rtot·duty·I;
        // solving motor and battery together (not with last step's Vbus) keeps the voltage from flipping each step
        const duty = s.V / Vrest;
        const Ifree = connected ? (duty * Vrest + L / h * s.I - emf) / (R + L / h + Rtot * duty ** 2) : 0;
        let I = Math.min(Math.abs(Ifree), Imax) * Math.sign(Ifree);
        // supply limit: set the motor current where the motors' power I·(I·R + emf) is what the battery gives at the limit.
        // Unlimited, the battery current is duty·I; past the battery's peak power that can exceed the limit with less power.
        const overSupply = I === Ifree ? Math.abs(duty * I) > Isupply : I * (I * R + emf) > Pmax;
        if (connected && !(braking && method !== "Reverse") && overSupply) {
            I = (-emf + Math.sign(I) * Math.sqrt(emf ** 2 + 4 * R * Pmax)) / (2 * R);
            I = Math.min(Math.abs(I), Imax) * Math.sign(I);  // at low speed this current can be above the free one
        }

        // the gearbox loses power whichever way it flows: the wheels get less torque than the motors make,
        // and need more than the motors take when the motors hold them back
        let Tmotor = (I - If) * km;
        const gear = Tmotor * s.v >= 0 ? ratio * eff : ratio / eff;
        let T = Tmotor * gear;

        // slip detection
        if (s.slip && Math.abs(T) < Tslip_k) s.slip = false;
        else if (!s.slip && Math.abs(T) > Tslip_s) s.slip = true;
        if (s.slip) {
            T = Tslip_k * Math.sign(T);
            Tmotor = T / gear;
            I = Tmotor / km + If;
        }

        s.a = T / r / m;
        s.v += s.a * h;
        s.x += s.v * h + 0.5 * s.a * h ** 2;
        s.I = I;
        // The controller passes the motors only the voltage they use (less than the battery's while current-limited),
        // so the battery supplies the motors' power, not their current. Shorted or disconnected motors draw nothing.
        const Vmotor = Math.max(-s.Vbus, Math.min(s.Vbus, I * R + emf));
        const P = braking && method !== "Reverse" ? 0 : I * Vmotor;
        // battery voltage that delivers P through Rtot: Vbus² - Vrest·Vbus + Rtot·P = 0
        // shortcut: past the battery's peak power (Vrest²/4Rtot) it holds Vbus at Vrest/2 instead of cutting motor current
        const disc = Vrest ** 2 - 4 * Rtot * P;
        if (I === Ifree && P !== 0) {  // nothing limited the current: the battery sags with duty·I
            s.Vbus = Vrest - Rtot * duty * I;
            s.Ibatt = duty * I;
        } else {
            s.Vbus = disc > 0 ? (Vrest + Math.sqrt(disc)) / 2 : Vrest / 2;
            s.Ibatt = P / s.Vbus;
        }
        const Vnew = !braking ? Vrest : method === "Reverse" ? -Vrest : 0;  // s.V is duty·Vrest
        s.V = Math.abs(Vnew - s.V) > dVrate * h ? s.V + dVrate * h * Math.sign(Vnew - s.V) : Vnew;
    }

    // Stopping distance from each speed, read off one stop simulated from free speed at the battery's resting voltage.
    // shortcut: assumes a stop depends only on the speed it starts from (ignores the ~10 ms voltage ramp); upgrade if dt gets coarse
    const brakeV = [], brakeX = [];
    if (stopAtEnd) {
        const s = { x: 0, v: vmax * Math.max(1, Vrest / 12), V: Vrest, Vbus: Vrest, I: 0, slip: false };
        // coasting can take longer than the sim. time, so let this run up to a minute
        // coasting motors are disconnected, so nothing changes fast and 20 ms steps are plenty (about 10x fewer)
        const h = method === "Coast" ? Math.max(dt, 0.02) : dt;
        for (let k = 0; k < Math.max(tmax, 60) / h && !stopped(s); k++) { brakeV.push(s.v); brakeX.push(s.x); step(s, true, h); }
        brakeV.push(s.v); brakeX.push(s.x);
    }
    const stopDist = v => {  // brakeV falls as the stop goes on: find the first entry at or below v
        let lo = 0, hi = brakeV.length - 1;
        while (lo < hi) { const mid = (lo + hi) >> 1; brakeV[mid] <= v ? hi = mid : lo = mid + 1; }
        return brakeX[brakeX.length - 1] - brakeX[lo];
    };

    const out = { t: [], x: [], v: [], a: [], current: [], battery: [], slip: [], time: Infinity, minBattery: Vrest,
        freeSpeed: vmax / $("#free_speed-u").val(),
        pushCurrent: (Tslip_k / ratio / (km * eff) + If) / $("#mot_num").val() };

    const s = { x: 0, v: 0, V: Vrest, Vbus: Vrest, I: 0, slip: false };
    let t = 0, braking = false;
    while (t < tmax) {
        // start braking once the distance left is no more than the stopping distance
        if (stopAtEnd && !braking && (stopAfter ? s.x > xmax : s.x + stopDist(s.v) >= xmax)) { braking = true; out.brakeStart = out.t.length; }
        step(s, braking);

        const battery = s.Vbus;
        out.t.push(t); out.x.push(s.x); out.v.push(s.v); out.a.push(s.a); out.current.push(s.I); out.slip.push(s.slip); out.battery.push(battery);
        out.minBattery = Math.min(out.minBattery, battery);

        if (stopAtEnd ? braking && stopped(s) : s.x > xmax) { out.time = t; break; }
        t += dt;
    }
    return out;
}
