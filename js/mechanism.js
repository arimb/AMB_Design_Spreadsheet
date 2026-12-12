let motors;

$(function(){
    const P = MechanismPresets, A = MechanismAdvice, S = StartupMath;
    const num = sel => toNumber($(sel).val());
    // Value at full precision: update_units keeps the unrounded value in data("full-val")
    function fullVal(sel) {
        const el = $(sel), shown = parseFloat(el.val()), fv = el.data("full-val");
        return (fv && +(+fv).toFixed(3) === shown) ? fv : toNumber(el.val());
    }
    const fmtR = r => r >= 10 ? Math.round(r) : formatValue(r, 1);

    // Read before calculators.js rewrites the URL (it adds "?=" for the title)
    const initialParams = new URLSearchParams(window.location.search);
    const hasSavedState = [...initialParams.keys()].some(k => k);

    // Links only store changed fields, so restore the old pages' defaults before url_query runs:
    // old Ratio page radius was 1 in; old Startup page (redirects here with #startup) fell back to 60 A
    const legacyDefaults = [];  // re-triggered after url_query so they get written into the link
    if (hasSavedState) {
        const fromStartup = window.location.hash === "#startup";
        if (!fromStartup && !initialParams.has("radius") && !initialParams.has("preset"))
            legacyDefaults.push($("#radius").val(1));
        if (fromStartup && !initialParams.has("maxI"))
            legacyDefaults.push($("#maxI").val(60));
    }

    // Follow the recommended ratio until the student picks their own
    let followRecommendation = !initialParams.get("rat");
    let last = null;  // {ss, radius, load} from the latest recompute, for the MAX buttons
    let ratioChart, simChart, pending;
    function schedule() {
        clearTimeout(pending);
        pending = setTimeout(recompute, 30);
    }

    // ---- Step 1: mechanism type ----
    for (const [key, p] of Object.entries(P))
        $("#presets").append(`<button type="button" class="preset-card" data-preset="${key}"><span class="icon">${p.icon}</span>${p.name}</button>`);
    $("#presets").on("click", "button.preset-card", function(){ applyPreset($(this).data("preset")); });
    $("#preset").on("change", function(){ relabel(this.value); });

    const presetOf = () => P[$("#preset").val()];

    function relabel(key) {
        const p = P[key] || P.custom;
        $(".preset-card").removeClass("selected").filter(`[data-preset="${key}"]`).addClass("selected");
        $("#preset-blurb").text(P[key] ? p.blurb : "Pick the closest match. It fills in starting values you can change.");
        for (const f of ["radius", "mass", "load"]) {
            $(`#${f}-label`).text(p[f + "Label"]);
            $(`#${f}-hint`).text(p[f + "Hint"]);
        }
        const h = P[key] && P[key].helper;
        $("#helper").toggle(!!h);
        if (!h) return;
        $(".h-field").hide();
        for (const [k, [label]] of Object.entries(h.fields))
            $(`#h-${k}`).closest(".h-field").show().children("label").text(label);
        $("#helper-how").text(h.how);
        updateHelper();
    }

    // ---- Step 3 helper: turns mechanism-specific numbers into the mass and load the simulation uses ----
    function helperResult() {
        const h = presetOf() && presetOf().helper;
        const r = fullVal("#radius") * num("#radius-u");
        if (!h || !(r > 0)) return null;
        const v = { r };
        for (const k of Object.keys(h.fields)) {
            const u = $(`#h-${k}-u`);
            v[k] = fullVal(`#h-${k}`) * (u.length ? toNumber(u.val(), 1) : 1);
        }
        return h.compute(v);
    }

    function updateHelper() {
        const out = helperResult();
        if (!out) return;
        const unit = id => $(`#${id}-u option:selected`).text();
        const parts = [`effective weight ≈ <b>${formatValue(out.mass / num("#mass-u"), 1)} ${unit("mass")}</b>`];
        if (out.load !== undefined)
            parts.push(`load ≈ <b>${formatValue(Math.max(0, out.load) / num("#load-u"), 1)} ${unit("load")}</b>`);
        $("#helper-out").html(parts.join(", "));
    }
    $("#helper").on("input change", "input, select", updateHelper);
    $("#radius, #radius-u, #mass-u, #load-u").on("change", updateHelper);

    $("#helper-use").on("click", () => {
        const out = helperResult();
        if (!out) return;
        $("#mass").removeData("full-val").val(formatValue(out.mass / num("#mass-u"))).trigger("change");
        if (out.load !== undefined)
            $("#load").removeData("full-val").val(formatValue(Math.max(0, out.load) / num("#load-u"))).trigger("change");
    });

    function setWithUnit(id, value, unit) {
        const sel = $(`#${id}-u`);
        sel.val(String(unit)).data("unit-factor", sel.val()).trigger("change");
        $(`#${id}`).removeData("full-val").val(value).trigger("change");
    }

    function applyPreset(key) {
        const p = P[key], d = p.defaults, kind = p.target.type;
        $("#preset").val(key).trigger("change");
        setWithUnit("radius", d.radius, d.radiusUnit);
        setWithUnit("mass", d.mass, d.massUnit);
        setWithUnit("load", d.load, d.loadUnit);
        $("#volt").val(d.volt ?? 12).trigger("change");
        if (p.helper)
            for (const [k, [, val, unit]] of Object.entries(p.helper.fields))
                if (unit) setWithUnit(`h-${k}`, val, unit);
                else if (val !== undefined) $(`#h-${k}`).val(String(val)).trigger("change");
        updateHelper();
        $(kind === "pos" ? "#by_pos" : "#by_vel").prop("checked", true).trigger("change");
        setWithUnit(`stop-${kind}-${p.target.unitKind}`, p.target.value, p.target.unit);
        if (kind === "pos")
            $("#stop-type").val("At Speed").trigger("change");
        followRecommendation = true;
        schedule();
    }

    // ---- Step 2: motor ----
    $("#motor").on("change", () => {
        const name = $("#motor").val();
        if (name === "Custom") {
            $(".motor-prop").prop("disabled", false);
        } else if (motors && motors[name]) {
            const m = motors[name];
            $("#mot_wf").val(m[0]);
            $("#mot_ts").val(m[1]);
            $("#mot_ts-u").val($("#mot_ts-u").children()[0].value).data("unit-factor", $("#mot_ts-u").val());
            $("#mot_if").val(m[2]);
            $("#mot_is").val(m[3]);
            $(".motor-prop").prop("disabled", true);
        }
        schedule();
    });

    loadJson("ref/motors.json").then(data => {
        motors = data;
        const names = Object.keys(motors);
        for (let i = names.length - 1; i >= 0; i--)
            $("#motor").prepend("<option>" + names[i] + "</option>");
        // url_query may have run before the motor list existed
        const fromUrl = initialParams.get("motor");
        $("#motor").val(fromUrl && (motors[fromUrl] || fromUrl === "Custom") ? fromUrl : names[0]).trigger("change");
    }).catch(error => console.error(error));

    // ---- Step 3: goal; rotation and distance are linked through the radius ----
    function updateGoal() {
        const pos = $("#by_pos").prop("checked");
        $(".pos").toggle(pos);
        $(".vel").toggle(!pos);
    }
    $("input[name=pos-vel]").on("change", updateGoal);

    function syncTarget(kind, from) {
        const r = fullVal("#radius") * num("#radius-u");
        const rotU = num(`#stop-${kind}-rot-u`), linU = num(`#stop-${kind}-lin-u`);
        if (!(r > 0) || !rotU || !linU) return;
        const [src, dst, factor] = from === "rot"
            ? [`#stop-${kind}-rot`, `#stop-${kind}-lin`, rotU * r / linU]
            : [`#stop-${kind}-lin`, `#stop-${kind}-rot`, linU / r / rotU];
        const val = fullVal(src) * factor;
        $(dst).data("full-val", val).val(formatValue(val));
    }
    for (const kind of ["pos", "vel"])
        for (const from of ["rot", "lin"])
            $(`#stop-${kind}-${from}`).on("change", () => syncTarget(kind, from));
    $("#radius").on("change", () => {
        // keep whichever the mechanism type thinks in (an elevator keeps its travel distance)
        const from = presetOf() && presetOf().target.unitKind === "lin" ? "lin" : "rot";
        syncTarget("pos", from);
        syncTarget("vel", from);
    });

    // ---- Step 4: ratio ----
    $("#rat").on("input", () => { followRecommendation = false; });
    $("#use-recommended").on("click", () => { followRecommendation = true; schedule(); });

    function setRatio(r) {
        if (!(r > 0)) return;
        followRecommendation = false;
        $("#rat").val(fmtR(r)).trigger("change");
    }

    $("#ratio-tester input").on("change", () => {
        let ratio = 1;
        $("input.gearB").each((i, el) => { ratio *= toNumber($(el).val(), 1); });
        $("input.gearA").each((i, el) => { ratio /= toNumber($(el).val(), 1); });
        $("#total-ratio").val(formatValue(ratio, 2));
    });
    $("#total-ratio").on("click", () => setRatio(num("#total-ratio")));

    $("#max_power").on("click", () => last && setRatio(2 * last.load * last.radius / last.ss.Ts));
    $("#max_eff").on("click", () => last && setRatio(last.radius * last.load / last.ss.Ts * (1 + Math.sqrt(last.ss.Is / last.ss.If))));
    $("#stall").on("click", () => last && setRatio(last.radius * last.load / last.ss.Ts));

    $("main").on("change", "input, select", schedule);

    // ---- Calculation ----
    function showMessage(html) {
        $("#recommendation").html(html);
        $("#checks").empty();
    }

    function recompute() {
        if (!motors) return;
        const n = Math.max(1, Math.round(num("#mot_num")));
        const volt = num("#volt"), eff = num("#gbx_eff") / 100;
        const wf0 = num("#mot_wf") * Math.PI / 30, Ts0 = num("#mot_ts") * num("#mot_ts-u"), If0 = num("#mot_if"), Is0 = num("#mot_is");
        const limit = num("#maxI") || 60;  // per motor; the old Startup page also fell back to 60 A
        const radius = fullVal("#radius") * num("#radius-u");
        const mass = fullVal("#mass") * num("#mass-u");
        const load = fullVal("#load") * num("#load-u");
        const byPos = $("#by_pos").prop("checked");
        const kind = byPos ? "pos" : "vel";
        const target = { type: kind, value: fullVal(`#stop-${kind}-rot`) * num(`#stop-${kind}-rot-u`) };

        if (!(wf0 > 0 && Ts0 > 0 && Is0 > If0 && If0 >= 0))
            return showMessage("Fill in the motor specs (under <b>Advanced</b>) to see results.");
        if (!(radius > 0 && mass > 0 && target.value > 0 && volt > 0 && eff > 0))
            return showMessage("Fill in a radius, weight, goal, voltage and efficiency above zero to see results.");

        const p = { wf: wf0, Ts: Ts0 * eff * n, If: If0 * n, Is: Is0 * n, voltage: volt, currentLimit: limit * n,
            radius, mass, load, target, stopType: byPos ? $("#stop-type").val() : "At Speed", dt: (num("#dt") || 1) / 1000 };
        // Steady-state math scales the motor to the battery voltage, as the old Ratio page did
        const vs = volt / 12;
        const ss = { wf: wf0 * vs, Ts: Ts0 * vs * eff * n, If: If0 * vs * n, Is: Is0 * vs * n, radius, load, motorCount: n, voltage: volt,
            rotFUnit: num("#rot_f-u"), linFUnit: num("#lin_f-u"), stLoadUnit: 1, rotLUnit: num("#rot_l-u"), linLUnit: num("#lin_l-u") };
        last = { ss, radius, load };

        // Most force the motors can push with at a ratio: stall torque, or less if the current limit kicks in
        const kT = p.Ts / (p.Is - p.If);
        const maxPush = r => Math.min(ss.Ts * r / radius, kT * (p.currentLimit - p.If) * r / radius);
        const holdOk = r => A.holdCheck(maxPush(r), load).level !== "bad";

        let minR = num("#min-ratio") || 1, maxR = num("#max-ratio") || 1000;
        if (!(maxR > minR && minR > 0)) [minR, maxR] = [1, 1000];
        p.tmax = A.autoMaxTime(p, minR, maxR);
        $("#tmax").val(formatValue(p.tmax, 2));
        const sweep = A.sweepRatios(p, minR, maxR, 60);
        const rec = A.recommendRange(sweep, holdOk);

        if (!rec) {
            $("#recommendation").html(`<b>No gear ratio between ${fmtR(minR)}:1 and ${fmtR(maxR)}:1 works.</b> The motors can't move this load, or can't reach the goal within ${formatValue(p.tmax, 1)} s. Try more motors, a stronger motor, a higher current limit, or a lighter load.`);
        } else {
            $("#recommendation").html(`Recommended gear ratio: about <b>${fmtR(rec.best)}:1</b>` +
                (rec.max > rec.min ? `. Anything from ${fmtR(rec.min)}:1 to ${fmtR(rec.max)}:1 is nearly as fast.` : "."));
            if (followRecommendation)
                $("#rat").val(fmtR(rec.best));
        }
        $("#use-recommended").toggle(!followRecommendation && !!rec);

        const ratio = num("#rat");
        if (!(ratio > 0)) {
            drawRatioGraph(sweep, rec, minR, maxR, p.tmax, ratio, Infinity);
            $("#checks").html('<li class="info"><span class="mark">ℹ</span>Enter a gear ratio to check it.</li>');
            return;
        }

        // Give the chosen ratio the full time budget: a slower-but-valid ratio shouldn't show as failing
        const simP = { ...p, tmax: 30 };
        const sim = S.simulateMechanism(simP, ratio);
        const time = S.timeToTarget(sim, simP);
        const hold = A.holdCheck(maxPush(ratio), load);
        const vals = MechanismMath.calculateMechanismValues(ss, ratio);
        const checks = [
            Number.isFinite(time)
                ? { level: "ok", text: `Reaches the goal in ${time.toFixed(2)} s` }
                : { level: "bad", text: `Doesn't reach the goal within ${formatValue(simP.tmax, 1)} s` },
            hold
        ];
        // "while moving" current makes no sense if it can't move
        if (hold.level !== "bad") {
            checks.push(A.currentCheck(vals[5], limit));
            if (load > 0 && byPos)
                checks.push({ level: "info", text: `Holding it still takes about ${vals[6].toFixed(2)} V and ${vals[5].toFixed(0)} A per motor. That voltage is your <b>kG</b> (gravity feedforward).` });
            if (load > 0 && vals[7] > 0) {
                const pct = (vals[7] * 100).toFixed(0);
                const best = ss.If > 0 ? radius * load / ss.Ts * (1 + Math.sqrt(ss.Is / ss.If)) : 0;
                const tip = best > 0 ? ` The most efficient ratio for this load is about ${fmtR(best)}:1.` : "";
                checks.push(vals[7] >= 0.4
                    ? { level: "ok", text: `Motors turn about ${pct}% of their power into motion while moving` }
                    : { level: byPos ? "info" : "warn", text: `Motors turn only ${pct}% of their power into motion; the rest becomes heat. ` +
                        (byPos ? "Fine for short moves." : "This runs nonstop, so the motors will get hot.") + tip });
            }
        }
        const firstFree = sim.limited.findIndex(l => !l);
        if (Number.isFinite(time) && firstFree > 1)
            checks.push({ level: "info", text: `The current limit holds it back for the first ${sim.t[firstFree].toFixed(2)} s. That's normal for a fast start.` });
        const marks = { ok: "✓", warn: "⚠", bad: "✗", info: "ℹ" };
        $("#checks").html(checks.map(c => `<li class="${c.level}"><span class="mark">${marks[c.level]}</span>${c.text}</li>`).join(""));

        // Details table (stall load converted to its own unit here, since stLoadUnit is 1)
        const ids = ["rot_f", "lin_f", "st_load", "rot_l", "lin_l", "current", "st_volt", "eff"];
        vals[2] /= num("#st_load-u");
        vals[7] *= 100;
        ids.forEach((id, i) => $(`#${id}`).removeData("full-val").val(Number.isFinite(vals[i]) ? formatValue(vals[i], 2) : ""));

        drawRatioGraph(sweep, rec, minR, maxR, p.tmax, ratio, time);
        drawSimGraph(sim, simP, n, limit);
    }

    // ---- Graphs ----
    const GREEN = "#2e9e44", RED = "#c62828", BLUE = "#1f5fbf", ORANGE = "#e08600";
    // Log axes: label only 1, 2, 5 × 10^n so the ticks stay readable
    const logTick = v => { const m = v / 10 ** Math.floor(Math.log10(v) + 1e-9); return [1, 2, 5].some(k => Math.abs(m - k) < 1e-6) ? v : ""; };

    function drawRatioGraph(sweep, rec, minR, maxR, tmax, ratio, time) {
        const pts = sweep.map(s => ({ x: s.ratio, y: Number.isFinite(s.time) ? s.time : null }));
        const band = rec ? pts.filter(pt => pt.x >= rec.min * (1 - 1e-9) && pt.x <= rec.max * (1 + 1e-9)) : [];
        // Zoom to the interesting part: up to 4x the fastest time
        const fastest = Math.min(...sweep.map(s => s.time));
        const yMax = (Number.isFinite(fastest) ? Math.min(tmax, 4 * fastest) : tmax) * 1.05;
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
                    y: { min: 0, max: yMax, title: { display: true, text: "Time to reach goal (s)" } }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: { filter: item => item.datasetIndex === 0, displayColors: false,
                        callbacks: { title: items => `${fmtR(items[0].parsed.x)}:1`, label: item => `${item.parsed.y.toFixed(2)} s (click to use)` } }
                }
            }
        });
    }

    function drawSimGraph(sim, p, n, limit) {
        const lin = presetOf() ? presetOf().target.unitKind === "lin" : false;
        const uSel = `#stop-${p.target.type}-${lin ? "lin" : "rot"}-u`;
        const uVal = num(uSel), uName = $(uSel + " option:selected").text();
        const toDisp = q => lin ? q * p.radius / uVal : q / uVal;
        const step = Math.max(1, Math.ceil(sim.t.length / 400));
        const series = (arr, f) => sim.t.filter((_, i) => i % step === 0).map((t, j) => ({ x: t, y: f(arr[j * step]) }));
        const tEnd = sim.t[sim.t.length - 1];
        const byPos = p.target.type === "pos";
        // position goals: position on the left axis, speed on its own right axis
        const posUnit = byPos ? uName : "", speedUnit = byPos ? `${uName}/s` : uName;
        const line = (label, data, color, yAxisID, extra) => ({ label, data, borderColor: color, backgroundColor: color, borderWidth: 2, pointRadius: 0, yAxisID, ...extra });
        const flat = y => [{ x: 0, y }, { x: tEnd, y }];

        const datasets = [];
        if (byPos)
            datasets.push(line("Position", series(sim.x, toDisp), BLUE, "y"));
        datasets.push(
            line("Speed", series(sim.v, toDisp), GREEN, byPos ? "yv" : "y"),
            line("Goal", flat(toDisp(p.target.value)), RED, "y", { borderDash: [6, 4] }),
            line("Current per motor", series(sim.current, c => c / n), ORANGE, "y2"),
            line("Current limit", flat(limit), ORANGE, "y2", { borderDash: [2, 3], borderWidth: 1 }),
            line("Acceleration", series(sim.a, a => a), "magenta", "y3", { hidden: true })
        );
        const units = { Position: posUnit, Speed: speedUnit, Goal: byPos ? posUnit : speedUnit, "Current per motor": "A", "Current limit": "A", Acceleration: "rad/s²" };
        if (simChart) simChart.destroy();
        simChart = new Chart("sim-graph", {
            type: "line",
            data: { datasets },
            options: {
                animation: { duration: 0 },
                interaction: { mode: "index", intersect: false },
                scales: {
                    x: { type: "linear", min: 0, max: tEnd, title: { display: true, text: "Time (s)" }, ticks: { maxRotation: 0 } },
                    y: { position: "left", min: 0, title: { display: true, text: byPos ? `Position (${posUnit})` : `Speed (${speedUnit})`, color: byPos ? BLUE : GREEN } },
                    yv: { position: "right", display: "auto", min: 0, title: { display: true, text: `Speed (${speedUnit})`, color: GREEN }, grid: { drawOnChartArea: false } },
                    y2: { position: "right", suggestedMin: 0, title: { display: true, text: "Current (A)", color: ORANGE }, grid: { drawOnChartArea: false } },
                    y3: { position: "right", display: "auto", title: { display: true, text: "Acceleration (rad/s²)" }, grid: { drawOnChartArea: false } }
                },
                plugins: {
                    legend: { labels: { usePointStyle: true, pointStyle: "line", boxWidth: 30 } },
                    tooltip: { callbacks: { title: items => `t = ${items[0].parsed.x.toFixed(2)} s`,
                        label: item => `${item.dataset.label}: ${formatValue(item.parsed.y, 2)} ${units[item.dataset.label]}` } }
                }
            }
        });
    }

    // ---- Start-up: after calculators.js has restored any URL state ----
    setTimeout(() => {
        updateGoal();
        if (hasSavedState) {
            relabel($("#preset").val());
            legacyDefaults.forEach(el => el.trigger("change"));
            // old Startup links stored the ratio as sim-ratio
            if ($("#sim-ratio").val() && !$("#rat").val()) {
                followRecommendation = false;
                $("#rat").val($("#sim-ratio").val());
            }
            schedule();
        } else {
            applyPreset("arm");
        }
    });
});
