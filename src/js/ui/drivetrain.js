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

    let ratioChart, simChart, powerChart, graphData = null;
    const schedule = scheduled(recompute, () => showMessage("Loading..."));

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
        $("#motor").prepend(motorOption(name));
    $("#motor").val(Object.keys(motors)[0]).trigger("change");

    // ---- Ratio ----
    function setRatio(r) {
        if (!(r > 0)) return;
        followRecommendation = false;
        $("#rat").val(fmtR(r)).trigger("change");
    }
    $("#rat").on("input", () => { followRecommendation = false; });
    $("#use-recommended").on("click", () => { followRecommendation = true; $("#rat").val("").trigger("change"); });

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

    // ---- Calculation ----
    const OUTPUTS = "#free_speed, #push_current, #sprint_time, #min_volt";
    function clearResults() {
        $(OUTPUTS).val("");
        if (followRecommendation) $("#rat").val("");  // a result, not the student's own
        else $("#use-recommended").css("visibility", "");  // a way out of a bad ratio
    }
    function showMessage(html) {
        $("#recommendation").html(html);
        $("#checks").empty();
        clearResults();
        $("main").addClass("no-results");
    }

    async function recompute(paused) {
        if (!inputsOk("", [outOfOrder("mot_if", "mot_is", true)])) return clearResults();
        readMotor();
        const tmax = num("#tmax"), dist = num("#dist");
        if (!(wf > 0 && Ts > 0 && Is > If && If >= 0))
            return showMessage("Fill in the motor specs (under <b>Motor specs</b>) to see results.");
        if (!(num("#weight") > 0 && num("#wheel_diam") > 0 && dist > 0 && num("#vrest") > 0 && eff > 0 && tmax > 0 && num("#dt") > 0))
            return showMessage("Fill in a weight, wheel size, distance, voltage and efficiency above zero to see results.");

        // Sweep wide, then zoom to the ratios near the fastest one
        const sweep = async (lo, hi, steps) => {
            const sims = [];
            for (let i = 0; i <= steps; i++) {
                const ratio = lo * Math.pow(hi / lo, i / steps);
                const sim = simulate(ratio, false);
                sims.push({ ratio, time: sim.time, freeSpeed: sim.freeSpeed, pushCurrent: sim.pushCurrent });
                if (await paused()) return null;
            }
            return sims;
        };
        let lo = 1.5, hi = 40, sw = await sweep(lo, hi, 30);
        if (!sw) return;
        let fastest = Math.min(...sw.map(s => s.time));
        if (Number.isFinite(fastest)) {
            const near = sw.filter(s => s.time <= 2 * fastest).map(s => s.ratio);
            [lo, hi] = [Math.max(1, Math.min(...near) / 1.3), Math.max(...near) * 1.3];
            sw = await sweep(lo, hi, 50);
            if (!sw) return;
            fastest = Math.min(...sw.map(s => s.time));
        }
        $("main").removeClass("no-results");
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
        if (followRecommendation)
            $("#rat").val(rec ? fmtR(rec.best) : "");
        $("#use-recommended").css("visibility", !followRecommendation && rec ? "" : "hidden");

        const ratio = num("#rat");
        $("main").toggleClass("no-ratio", !(ratio > 0));
        if (!(ratio > 0)) {
            $(OUTPUTS).val("");
            drawRatioGraph(rec, ratio, Infinity);
            $("#checks").html('<li class="info"><span class="mark">ℹ</span>Enter a gear ratio to check it.</li>');
            return;
        }

        const sim = simulate(ratio);
        const brownout = num("#brownout") || 6.75;  // Systemcore and roboRIO 2 default
        const distU = $("#dist-u option:selected").text();
        const limit = num("#ilim");
        const checks = [];
        checks.push(Number.isFinite(sim.time)
            ? { level: "ok", text: `Covers ${nice(dist)} ${distU} in ${sim.time.toFixed(2)} s` +
                ($("#stop-type").val() !== "No Stop" ? ", including stopping" : "") }
            : { level: "bad", text: `Doesn't cover ${nice(dist)} ${distU} within ${tmax} s` });
        if (rec && Number.isFinite(sim.time) && sim.time > fastest * 1.05 && (ratio < rec.min * 0.999 || ratio > rec.max * 1.001))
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
            ? { level: "bad", text: `The battery dips to ${sim.minBattery.toFixed(1)} V. Below ${brownout} V the robot controller browns out and cuts power to the motors. Set or lower the supply current limit.` }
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
        const speedU = $("#free_speed-u option:selected").text();
        const datasets = [
            { label: "Sprint time", data: pts, borderColor: "#333", backgroundColor: "#333", borderWidth: 2, pointRadius: 0, spanGaps: false, unit: "s" },
            { label: "Free speed", data: sw.map(s => ({ x: s.ratio, y: s.freeSpeed })), borderColor: BLUE, backgroundColor: BLUE, borderWidth: 2, pointRadius: 0, yAxisID: "ys", unit: speedU },
            { label: "Push current", data: sw.map(s => ({ x: s.ratio, y: s.pushCurrent })), borderColor: ORANGE, backgroundColor: ORANGE, borderWidth: 2, pointRadius: 0, yAxisID: "yi", unit: "A per motor" },
            { label: "Recommended", data: band, borderColor: GREEN, borderWidth: 6, pointRadius: 0, pointHoverRadius: 0, fill: "origin", backgroundColor: "rgba(46,158,68,0.2)" }
        ];
        if (ratio > 0) {
            datasets.push({ label: "Your ratio", data: [{ x: ratio, y: 0 }, { x: ratio, y: yMax }], borderColor: RED, borderDash: [5, 5], pointRadius: 0, pointHoverRadius: 0 });
            if (Number.isFinite(time) && time <= yMax)
                datasets.push({ label: "Your ratio", data: [{ x: ratio, y: time }], borderColor: RED, backgroundColor: RED, pointRadius: 6, pointHoverRadius: 6, showLine: false });
        }
        if (ratioChart) ratioChart.destroy();
        ratioChart = new Chart("ratio-graph", {
            type: "line",
            data: { datasets },
            options: {
                aspectRatio: innerWidth < 600 ? 1 : 2,  // the three axes leave little room on phones
                animation: { duration: 0 },
                interaction: { mode: "index", axis: "x", intersect: false },  // the first three lines share the sweep's x values
                onClick: (e, _, chart) => setRatio(chart.scales.x.getValueForPixel(e.x)),
                scales: {
                    x: { type: "logarithmic", min: minR, max: maxR, title: { display: true, text: "Gear ratio (X:1)" },
                        ticks: { autoSkip: false, maxRotation: 0, callback: logTick } },
                    y: { min: 0, max: yMax, ticks: { includeBounds: false }, title: { display: true, text: "Sprint time (s)" } },
                    ys: { position: "right", min: 0, grid: { drawOnChartArea: false }, title: { display: true, text: `Free speed (${speedU})`, color: BLUE } },
                    yi: { position: "right", min: 0, grid: { drawOnChartArea: false }, title: { display: true, text: "Push current (A)", color: ORANGE } }
                },
                plugins: {
                    legend: { labels: { filter: item => item.datasetIndex < 3, boxHeight: 2 } },
                    tooltip: { filter: item => item.datasetIndex < 3 && item.parsed.y != null,
                        callbacks: { title: items => `${fmtR(items[0].parsed.x)}:1 (click to use)`,
                            label: item => `${item.dataset.label}: ${item.datasetIndex ? nice(item.parsed.y) : item.parsed.y.toFixed(2)} ${item.dataset.unit}` } }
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
            aspectRatio: innerWidth < 600 ? 1.2 : 4,  // full-width card, two graphs stacked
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
            `<b style="color:${RED}">Thick red</b> on the battery line: below the ${brownout} V brownout voltage, where the robot controller cuts power to the motors. ` +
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

// Sprint simulation (js/math/drivetrain_math.js) with this page's inputs, in SI units
function simulate(ratio, keepSteps) {
    const opt = id => $(id).val() === "" ? null : +$(id).val();  // blank: no limit
    const sim = simulateSprint({
        wf, Ts, If, Is, eff, n: +$("#mot_num").val(),
        xmax: $("#dist").val() * $("#dist-u").val(), tmax: +$("#tmax").val(), dt: $("#dt").val() / 1000,
        Vrest: parseFloat($("#vrest").val()), Rtot: $("#resistance").val() / 1000,
        ilim: opt("#ilim"), slim: opt("#slim"), vramp: opt("#vramp"),
        m: $("#weight").val() * $("#weight-u").val(), r: $("#wheel_diam").val() / 2 * $("#wheel_diam-u").val(),
        cofs: +$("#cofs").val(), cofk: +$("#cofk").val(), driven: $("#driven_weight").val() / 100,
        stopType: $("#stop-type").val(), stopMethod: $("#stop-method").val()
    }, ratio, keepSteps);
    sim.freeSpeed /= $("#free_speed-u").val();
    return sim;
}
