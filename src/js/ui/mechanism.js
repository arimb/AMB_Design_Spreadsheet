let motors;

$(function(){
    const P = MechanismPresets, A = MechanismAdvice, S = StartupMath;
    const num = sel => toNumber($(sel).val());
    // Value at full precision: update_units keeps the unrounded value in data("full-val")
    function fullVal(sel) {
        const el = $(sel), shown = parseFloat(el.val()), fv = el.data("full-val");
        return (fv && showsFullVal(fv, shown)) ? fv : toNumber(el.val());
    }

    // Read before calculators.js rewrites the URL (it adds "?=" for the title)
    const initialParams = new URLSearchParams(window.location.search);
    const hasSavedState = [...initialParams.keys()].some(k => k && !isVersionKey(k)) || isLegacyLink;
    const fromStartup = window.location.hash === "#startup";

    // Links only store changed fields, so restore the old pages' defaults before url_query runs:
    // old Ratio page radius was 1 in and it had no current limit; old Startup page (redirects here with #startup) fell back to 60 A
    const legacyDefaults = [];  // re-triggered after url_query so they get written into the link
    if (isLegacyLink) {
        if (!fromStartup && !initialParams.get("radius") && !initialParams.has("preset"))
            legacyDefaults.push($("#radius").val(1));
        if (!initialParams.get("maxI"))
            legacyDefaults.push($("#maxI").val(fromStartup ? 60 : ""));
        // saved again as version 2, a link without a type would open as the arm
        if (!initialParams.has("preset")) legacyDefaults.push($("#preset").val("custom"));
        // after the type, whose defaults would overwrite them
        for (const id of ["stop-pos-lin", "stop-vel-lin"]) if (initialParams.get(id)) legacyDefaults.push($("#" + id));
    }

    // Old Ratio-page links may set the ratio through a speed, current, etc.: replay them once the link is read and motors are known
    let restored = false, legacyPending = isLegacyLink;
    function applyLegacyRatio() {
        if (!restored || !legacyPending || !motors) return;
        legacyPending = false;
        applyLegacyMotorSpecs(initialParams);
        if (fromStartup) return;
        const r = legacyRatio(initialParams, motors);
        if (!(r > 0)) return;
        dropLinkParams(DRIVES);  // replayed into the ratio below; left in, they'd drive it again when the link is reopened
        followRecommendation = false;
        $("#rat").val(+r.toPrecision(6)).trigger("change");
    }

    // Details fields the student can type into to solve the ratio (the old Ratio page's driving fields).
    // The one typed last drives: it's kept in the link and re-solved whenever anything else changes.
    const DRIVES = ["rot_f", "lin_f", "st_load", "rot_l", "lin_l", "current", "st_volt"];
    let driver = isLegacyLink ? null : DRIVES.find(k => initialParams.get(k)) || null;
    // Follow the recommended ratio until the student picks their own
    let followRecommendation = !initialParams.get("rat") && !driver;
    let last = null;  // {ss, radius, load} from the latest recompute, for the MAX buttons
    let ratioChart, simChart, pending;
    let detailCharts = [];  // speed, current, stall voltage and efficiency against the ratio, in "Show me the details"
    function schedule() {
        clearTimeout(pending);
        pending = setTimeout(recompute, 30);
    }

    // ---- Step 1: mechanism type ----
    for (const [key, p] of Object.entries(P))
        $("#presets").append(`<button type="button" class="preset-card" data-preset="${key}"><span class="icon">${p.icon}</span>${p.name}</button>`);
    $("#presets").on("click", "button.preset-card", function(){
        if ($(this).data("preset") !== $("#preset").val()) applyPreset($(this).data("preset"));
    });
    $("#preset").on("change", function(){ relabel(this.value); });

    const presetOf = () => Object.hasOwn(P, $("#preset").val()) ? P[$("#preset").val()] : undefined;

    function relabel(key) {
        const p = P[key] || P.custom, h = P[key] && P[key].helper;
        $(".preset-card").each((i, el) => { $(el).toggleClass("selected", el.dataset.preset === key).attr("aria-pressed", el.dataset.preset === key); });
        $("#preset-blurb").text(P[key] ? p.blurb : "Pick the closest match. It fills in starting values you can change.");
        for (const f of ["radius", "mass", "load"]) {
            $(`#${f}-label`).text(p[f + "Label"]);
            $(`#${f}-hint`).data("tipso", p[f + "Hint"]).css("visibility", p[f + "Hint"] ? "" : "hidden");
        }
        // Known mechanisms ask for real measurements; only Custom (and old links) ask for radius/mass/load directly
        $("#helper").toggle(!!h);
        $("#direct").toggle(!h);
        const speedOnly = key === "flywheel" || key === "roller";
        $("#pos-vel").toggle(!speedOnly);
        if (speedOnly) $("#by_vel").prop("checked", true);
        updateGoal();
        $(".graph-el").toggle(key !== "roller");  // intakes only need the steady state
        // known mechanisms show the goal only in the unit they think in (an elevator in inches, not degrees)
        const other = h ? (p.target.unitKind === "lin" ? "rot" : "lin") : null;
        for (const k of ["pos", "vel"])
            for (const u of ["rot", "lin"])
                $(`#stop-${k}-${u}, #stop-${k}-${u}-u`).toggle(u !== other);
        $(".field.pos > span, .field.vel > span, #goal-hint").toggle(!h);
        $("#helper-how").toggle(!!h);
        $("#h-adv").toggle(key === "flywheel" || key === "roller").children("summary").text(key === "roller" ? "Advanced: squeeze" : "Advanced: inertia wheel");
        if (!h) return fitLabels();
        $("#helper-how").data("tipso", h.how);
        applyHelper();
    }

    // ---- Step 3 helper: turns mechanism-specific numbers into the radius, mass and load the simulation uses ----
    function helperValues(h) {
        const v = {};
        for (const k of Object.keys(h.fields)) {
            const u = $(`#h-${k}-u`);
            v[k] = fullVal(`#h-${k}`) * (u.length ? toNumber(u.val(), 1) : 1);
        }
        return v;
    }

    // One label column per card, as wide as its longest label. Rows the user can switch to (goal type, helper rows
    // that appear for some values, closed dropdowns) count too, so changing them never shifts the centered form sideways.
    let ctx;
    function textWidth(el) {
        ctx = ctx || document.createElement("canvas").getContext("2d");
        ctx.font = getComputedStyle(el).font;
        return Math.ceil(ctx.measureText(el.textContent).width);
    }
    function fitLabels() {
        nameUnitMenus();  // the labels depend on the mechanism type
        $("div.form").each((i, form) => {
            // temporarily show the switchable rows so they can be measured (no repaint happens in between)
            const shown = $(form).find(".field.pos, .field.vel, .h-field").filter((j, r) => r.style.display === "none" && (!r.classList.contains("h-field") || r.textContent)).css("display", "flex");
            const labels = $(form).find("div.field > label:first-child, #pos-vel > span:first-child").css("width", "");
            form.style.minWidth = "";
            const inClosed = l => $(l).closest("details:not([open])").filter((j, d) => $(d).is(":visible")).length;
            const w = Math.max(...labels.map((j, l) => $(l).is(":visible") ? l.scrollWidth : inClosed(l) ? textWidth(l) : 0).get(), 0);
            if (w) labels.css("width", w + "px");
            form.style.minWidth = form.offsetWidth + "px";
            shown.css("display", "none");
        });
    }
    $("details").on("toggle", fitLabels);
    $(window).on("resize", fitLabels);

    function setHidden(id, si) {
        const val = si / num(`#${id}-u`);
        $(`#${id}`).data("full-val", val).val(formatValue(val)).trigger("change");
    }

    let excessLift = 0;  // N the counterbalance pulls up beyond the weight
    function applyHelper() {
        excessLift = 0;
        const h = presetOf() && presetOf().helper;
        if (!h) return;
        const v = helperValues(h);
        $(".h-field").hide().children("label").text("");  // emptied so fitLabels skips other mechanisms' rows
        for (const [k, [label, , , visible]] of Object.entries(h.fields))
            $(`#h-${k}`).closest(".h-field").toggle(!visible || visible(v)).children("label").text(label);
        fitLabels();
        // a blank weight counts as 0 unless every weight is blank; then the weight is unknown
        const weights = $("#h-massA, #h-massB").filter((i, el) => el.id.slice(2) in h.fields);
        weights.attr("placeholder", weights.toArray().every(el => el.value === "") ? "unknown" : "0");
        // recompute explains a bad value; a huge stage count would hang here first
        if ($(".h-field").get().some(row => row.style.display !== "none" && $(row).find("input").get().some(fieldProblem))) return;
        const out = h.compute(v);
        if (!(out.radius > 0)) return;
        setHidden("radius", out.radius);
        setHidden("mass", out.mass);
        setHidden("load", Math.max(0, out.load));
        excessLift = Math.max(0, -out.load);
    }
    $("#helper, #h-adv").on("change", "input, select", applyHelper);

    function setWithUnit(id, value, unit) {
        const sel = $(`#${id}-u`);
        sel.val(String(unit)).data("unit-factor", sel.val()).trigger("change");
        $(`#${id}`).removeData("full-val").val(value).trigger("change");
    }

    // The fields a type fills in: [id, name to remember it by, starting value, unit]. Types share field ids, so the name
    // has the label: an arm's weight comes back with the arm, but doesn't become the robot's weight for a climber.
    function presetFields(key) {
        const p = P[key], d = p.defaults, goal = `stop-${p.target.type}-${p.target.unitKind}`;
        return [
            ...(p.helper ? Object.entries(p.helper.fields).map(([k, [label, val, unit]]) => [`h-${k}`, `h-${k} ${label}`, val, unit])
                : ["radius", "mass", "load"].map(f => [f, f, d[f], d[f + "Unit"]])),
            ["volt", "volt", d.volt ?? 12], ["gbx_eff", "gbx_eff", d.eff ?? 90],
            [goal, goal, p.target.value, p.target.unit]
        ];
    }
    const typed = {};   // name -> [value, unit] the student typed, put back when a type with that field is picked
    const filled = {};  // id -> starting value (times its unit) last filled in, to tell what the student changed

    function applyPreset(key) {
        const p = P[key], d = p.defaults, kind = p.target.type, old = presetOf();
        if (old) for (const [id, name] of presetFields($("#preset").val())) {
            const shown = $(`#${id}`).val(), unit = $(`#${id}-u`).val();
            if (shown === "" || showsFullVal(filled[id] / toNumber(unit, 1), +shown)) delete typed[name];
            else typed[name] = [shown, unit];
        }
        const fields = presetFields(key).map(([id, name, val, unit]) => {
            filled[id] = val * (unit ?? 1);
            return [id, ...(typed[name] ?? [val, unit])];
        });
        const goal = fields.pop();
        if (p.helper) for (const f of ["radius", "mass", "load"]) setWithUnit(f, d[f], d[f + "Unit"]);  // the helper works these out
        for (const [id, val, unit] of fields)
            if (unit) setWithUnit(id, val, unit);
            else $(`#${id}`).val(String(val));
        $("#volt, #gbx_eff").trigger("change");
        const sameGoal = old && old.target.type === kind && old.target.unitKind === p.target.unitKind;
        if (!sameGoal) $(kind === "pos" ? "#by_pos" : "#by_vel").prop("checked", true).trigger("change");
        $("#preset").val(key).trigger("change");  // relabels and applies the helper
        setWithUnit(...goal);
        if (kind === "pos" && !sameGoal)
            $("#stop-type").val("At Speed").trigger("change");
        followRecommendation = true;
        schedule();
    }

    // ---- Step 2: motor ----
    $("#motor").on("change", () => {
        const name = $("#motor").val();
        $("#motor-specs").prop("open", name === "Custom");
        if (name === "Custom") {
            // Custom starts from the specs showing (the first motor's on a fresh load, as on the old pages);
            // store them in the link so it doesn't depend on which motor was picked before
            if (motors) [["#mot_wf", 0], ["#mot_ts", 1], ["#mot_if", 2], ["#mot_is", 3]].forEach(([sel, i]) => {
                if ($(sel).val() === "") $(sel).val(motors[Object.keys(motors)[0]][i]);
            });
            $("input.motor-prop").prop("readOnly", false); $("select.motor-prop").prop("disabled", false);
            $(".motor-prop").trigger("change");
        } else if (motors && motors[name]) {
            const m = motors[name];
            $("#mot_wf").val(m[0]);
            $("#mot_ts").val(m[1]);
            $("#mot_ts-u").val($("#mot_ts-u").children()[0].value).data("unit-factor", $("#mot_ts-u").val());
            $("#mot_if").val(m[2]);
            $("#mot_is").val(m[3]);
            $("input.motor-prop").prop("readOnly", true); $("select.motor-prop").prop("disabled", true);  // preset specs show as results
        }
        schedule();
    });

    loadJson("../ref/motors.json").then(data => {
        motors = data;
        const names = Object.keys(motors);
        for (let i = names.length - 1; i >= 0; i--)
            $("#motor").prepend(motorOption(names[i]));
        // url_query may have run before the motor list existed
        const fromUrl = initialParams.get("motor");
        linkWritesPaused = !fromUrl && !isLegacyLink;  // the first motor is a default, not the student's pick
        $("#motor").val(fromUrl && (motors[fromUrl] || fromUrl === "Custom") ? fromUrl : names[0]).trigger("change");
        linkWritesPaused = false;
        applyLegacyRatio();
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
        if ($(src).val() === "") return $(dst).removeData("full-val").val("");  // unknown stays unknown
        const val = fullVal(src) * factor;
        $(dst).data("full-val", val).val(nice(val));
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
    function stopDriving() {
        if (driver) dropLinkParams(DRIVES);
        driver = null;
    }
    $("#rat").on("input", () => { followRecommendation = false; stopDriving(); });
    // blank the ratio so the link stops storing the old one and follows the recommendation when reopened
    $("#use-recommended").on("click", () => { followRecommendation = true; stopDriving(); $("#rat").val("").trigger("change"); });
    $("#details").on("input", "input.drives", function(){
        dropLinkParams(DRIVES.filter(k => k !== this.id));
        driver = this.value === "" ? null : this.id;
        if (driver) followRecommendation = false;
    });
    // a unit switch changes the results too; in the link, one of them would set the ratio when it's reopened
    $("#details").on("change", "input.drives", function(){ if (this.id !== driver) dropLinkParams([this.id]); });

    function setRatio(r, shown = fmtR(r)) {
        if (!(r > 0)) return;
        followRecommendation = false;
        stopDriving();
        $("#rat").val(shown).trigger("change");
    }

    $("#ratio-tester input").on("change", () => {
        if (!inputsOk("#total-ratio", [], "#ratio-tester")) return;
        let ratio = 1;
        $("input.gearB").each((i, el) => { ratio *= toNumber($(el).val(), 1); });
        $("input.gearA").each((i, el) => { ratio /= toNumber($(el).val(), 1); });
        $("#total-ratio").val(nice(ratio));
    });
    $("#use-total").on("click", () => setRatio(num("#total-ratio"), num("#total-ratio")));

    $("#max_power").on("click", () => last && setRatio(2 * last.load * last.radius / last.ss.Ts));
    $("#max_eff").on("click", () => last && setRatio(last.radius * last.load / last.ss.Ts * (1 + Math.sqrt(last.ss.Is / last.ss.If))));
    $("#stall").on("click", () => last && setRatio(last.radius * last.load / MechanismMath.maxMotorTorque(last.ss)));  // stalls at the current limit, like the stall load

    $("main").on("change", "input, select", schedule);

    // ---- Calculation ----
    function clearResults() {
        last = null;
        $("#eff, input.drives").not(driver && `#${driver}`).not(".bad").val("");  // the student still has to see what to fix
        if (followRecommendation) $("#rat").val("");  // a result, not the student's own
        else $("#use-recommended").css("visibility", "");  // a way out of a bad ratio
    }
    function showMessage(html) {
        $("#recommendation").html(html);
        $("#checks").empty();
        clearResults();
        $("main").addClass("no-results");
    }

    function recompute() {
        if (!motors) return;
        if (!inputsOk("", [outOfOrder("mot_if", "mot_is", true), outOfOrder("min-ratio", "max-ratio", true),
            driver && !(fullVal(`#${driver}`) > 0) && [[driver], `${fieldName($(`#${driver}`)[0])} must be more than 0.`]])) return clearResults();
        $("main").removeClass("no-results");
        const n = Math.max(1, Math.round(num("#mot_num")));
        const volt = num("#volt"), eff = num("#gbx_eff") / 100;
        const wf0 = num("#mot_wf") * Math.PI / 30, Ts0 = num("#mot_ts") * num("#mot_ts-u"), If0 = num("#mot_if"), Is0 = num("#mot_is");
        const limit = num("#maxI") || Infinity;  // per motor; blank means no limit
        const radius = fullVal("#radius") * num("#radius-u");
        const mass = fullVal("#mass") * num("#mass-u");
        const load = fullVal("#load") * num("#load-u");
        const byPos = $("#by_pos").prop("checked");
        const kind = byPos ? "pos" : "vel";
        const target = { type: kind, value: fullVal(`#stop-${kind}-rot`) * num(`#stop-${kind}-rot-u`) };

        if (!(wf0 > 0 && Ts0 > 0 && Is0 > If0 && If0 >= 0))
            return showMessage("Fill in the motor specs (under <b>Motor specs</b>) to see results.");
        if (!(radius > 0 && volt > 0 && eff > 0))
            return showMessage("Fill in a radius, voltage and efficiency above zero to see results.");
        // Without a weight or goal there's no motion to simulate: show only the steady-state numbers (in the details)
        const key = $("#preset").val(), steadyOnly = key === "roller";
        const missing = [!steadyOnly && !(mass > 0) && "weight", !(target.value > 0) && "goal"].filter(Boolean);
        const partial = missing.length > 0;
        $("#ff").toggle(!partial);
        $("#graph-ratio, #graph-sim").toggle(!partial && !steadyOnly);
        if (partial && !wasPartial) $("#details").prop("open", true);  // its toggle event redraws
        wasPartial = partial;

        const p = { wf: wf0, Ts: Ts0 * eff * n, If: If0 * n, Is: Is0 * n, voltage: volt, currentLimit: limit * n,
            radius, mass, load, target, stopType: byPos ? $("#stop-type").val() : "At Speed", dt: Math.max(0.5, num("#dt") || 1) / 1000 };  // floor: a tiny step from an old link would hang the page
        // Steady-state math scales the motor to the applied voltage, as the old Ratio page did
        const vs = volt / 12;
        const ss = { wf: wf0 * vs, Ts: Ts0 * vs * eff * n, If: If0 * vs * n, Is: Is0 * vs * n, currentLimit: limit * n, radius, load, motorCount: n, voltage: volt,
            rotFUnit: num("#rot_f-u"), linFUnit: num("#lin_f-u"), stLoadUnit: 1, rotLUnit: num("#rot_l-u"), linLUnit: num("#lin_l-u") };
        last = { ss, radius, load, limit };
        // with no load, the "while pushing the load" numbers are just the free ones (or zero): leave them out
        const LOADED = ["rot_l", "lin_l", "current", "st_volt"];
        $("#rot_l, #current, #st_volt, #eff").closest(".field").toggle(load > 0);
        $("#ratio-current, #ratio-volt, #ratio-eff").parent().toggle(load > 0);
        if (!(load > 0) && LOADED.includes(driver)) stopDriving();
        // these ratios are 0 (or infinite) without a load, or without free current for MAX EFFICIENCY
        $("#max_power, #stall").prop("disabled", !(load > 0));
        $("#max_eff").prop("disabled", !(load > 0 && ss.If > 0));

        // Most force the motors can push with at a ratio: stall torque, or less if the current limit kicks in
        const maxPush = r => MechanismMath.maxMotorTorque(ss) * r / radius;
        const hold = r => A.holdCheck(maxPush(r), load);

        let rec = null;
        if (partial) {
            graphData = null;
            $("#recommendation").html(`<b>Fill in a ${missing.join(" and ")} above zero</b> to get a recommended gear ratio and see how long it takes. ` +
                "The speeds, current and stall numbers for your ratio are in <b>Show me the details</b> below.");
        } else
            rec = steadyOnly ? steadyRecommendation(ss, radius, load, target) : sweepRecommendation(p, ss, radius, load, target, key, r => hold(fmtR(r)).level);
        if (followRecommendation && !partial)
            $("#rat").val(rec ? fmtR(rec.best) : "");
        $("#use-recommended").css("visibility", !followRecommendation && rec ? "" : "hidden");  // hidden, not removed, so the centered row keeps its width

        // a typed details field sets the ratio; written to the link directly, as a change event would recompute again
        $("input.drives").removeClass("driving invalid");
        let driverOk = true;
        if (driver) {
            const r = MechanismMath.solveMechanismRatio(ss, driver, fullVal(`#${driver}`) * (driver === "st_load" ? num("#st_load-u") : 1));
            driverOk = r > 0;
            $(`#${driver}`).addClass(driverOk ? "driving" : "invalid");
            if (driverOk) {
                $("#rat").val(fmtR(r));
                url_query_set.call($("#rat")[0]);
            }
        }

        const ratio = num("#rat");
        $("#build-links").toggle(ratio > 0);
        // 2% off: an exact match to a recommended ratio is rare
        $("#to-gearbox").attr("href", "gearbox_options.html?" + new URLSearchParams([[LINK_VERSION, ""], ["ratio", ratio], ["rat_dev", 2]]));
        $("#to-planetary").attr("href", "planetary.html?" + new URLSearchParams([[LINK_VERSION, ""], ["desired", ratio]]));
        $("main").toggleClass("no-ratio", !(ratio > 0));
        if (!(ratio > 0)) {
            $("#eff, input.drives").val("");
            if (!steadyOnly && !partial) drawRatioGraph(rec, p.tmax, ratio, Infinity);
            $("#checks").html('<li class="info"><span class="mark">ℹ</span>Enter a gear ratio to check it.</li>');
            return;
        }

        const held = hold(ratio);
        const vals = MechanismMath.calculateMechanismValues(ss, ratio);
        const checks = [];
        if (!driverOk)
            checks.push({ level: "bad", text: `No gear ratio gives that ${$(`label[for=${driver.replace("lin_", "rot_")}]`).text().toLowerCase()} with this motor and load. The numbers below are for ${fmtR(ratio)}:1` });
        let sim, simP, time;
        if (partial) {
            // nothing to check against a goal
        } else if (steadyOnly) {
            // loaded surface speed vs the target
            const v = ss.wf / ratio * (1 - load * radius / (ss.Ts * ratio)), linU = num("#stop-vel-lin-u");
            const show = x => `${nice(x * radius / linU)} ${$("#stop-vel-lin-u option:selected").text()}`;
            if (!(load > 0)) {
                const share = target.value * ratio / ss.wf;
                checks.push(share <= 1
                    ? { level: "ok", text: `Free speed is ${show(v)}. Your ${show(target.value)} goal is ${(share * 100).toFixed(0)}% of that` }
                    : { level: "warn", text: `Free speed is only ${show(v)}, short of your ${show(target.value)} goal` },
                    { level: "info", text: "Drag from the game piece isn't counted. Enter the squeeze under Advanced to check it" });
            } else if (held.level !== "bad") checks.push(v >= 0.95 * target.value
                ? { level: "ok", text: `Runs at about ${show(v)} while pushing the drag (${show(ss.wf / ratio)} with nothing in it)` }
                : { level: "warn", text: `Only reaches about ${show(Math.max(0, v))} while pushing the drag, short of your ${show(target.value)} goal` });
        } else {
            // Give the chosen ratio the full time budget: a slower-but-valid ratio shouldn't show as failing
            simP = { ...p, tmax: 30 };
            sim = S.simulateMechanism(simP, ratio);
            time = S.timeToTarget(sim, simP);
            if (rec && rec.at80 && Math.abs(ratio - rec.best) / rec.best < 0.02)
                checks.push({ level: "ok", text: "Reaches your speed at 80% power, leaving 20% to cover battery sag and to recover speed after each shot" });
            checks.push(Number.isFinite(time)
                ? { level: "ok", text: `${p.target.type === "vel" ? "Gets up to speed" : "Reaches the goal"} in ${time.toFixed(2)} s` }
                : { level: "bad", text: `Doesn't reach the goal within ${simP.tmax} s` });
        }
        checks.push(excessLift > 0 ? { level: "warn", text: `The counterbalance pulls up ${nice(excessLift / num("#load-u"))} ${$("#load-u option:selected").text()} more than the weight, ` +
            "so the motors have to hold it down. The numbers here don't include that" }
            : steadyOnly && !(load > 0) ? A.pushCheck(maxPush(ratio), `${nice(maxPush(ratio) / num("#h-squeeze-u"))} ${$("#h-squeeze-u option:selected").text()}`) : held);
        // "while moving" current makes no sense if it can't move
        if (held.level !== "bad") {
            if (load > 0) checks.push(A.currentCheck(vals[5], limit));  // with no load it's just the free current
            if (load > 0 && vals[7] > 0 && vals[7] < 0.4) {
                const best = radius * load / ss.Ts * (1 + Math.sqrt(ss.Is / ss.If));  // most efficient ratio
                checks.push({ level: "warn", text: `Motors turn only ${(vals[7] * 100).toFixed(0)}% of their power into motion; the rest becomes heat. ` +
                    `A ${ratio < best ? "bigger" : "smaller"} ratio is more efficient` });
            }
        }
        if (sim) {
            const firstFree = sim.limited.findIndex(l => !l);
            if (Number.isFinite(time) && firstFree > 1)
                checks.push({ level: "info", text: `The current limit holds it back for the first ${sim.t[firstFree].toFixed(2)} s. That's normal for a fast start.` });
        }
        showChecks(checks);

        // Details table (stall load converted to its own unit here, since stLoadUnit is 1)
        const ids = ["rot_f", "lin_f", "st_load", "rot_l", "lin_l", "current", "st_volt", "eff"];
        vals[2] /= num("#st_load-u");
        vals[7] *= 100;
        ids.forEach((id, i) => { if (id !== driver) $(`#${id}`).removeData("full-val").val(nice(vals[i])); });  // keep what the student typed

        showFeedforward({ key, ratio, radius, mass, load, wf0, Ts0, eff, n, kG: vals[6], gravity: byPos && load > 0 && key !== "roller" && key !== "flywheel" });
        if (!steadyOnly && !partial) {
            drawRatioGraph(rec, p.tmax, ratio, time);
            drawSimGraph(sim, simP, n, limit);
        } else {
            // no ratio sweep to follow: the graph range fields, or 5x either side of the ratio
            const userMin = num("#min-ratio"), userMax = num("#max-ratio");
            if (userMin > 0 && userMax > userMin) drawRatioDetails(userMin, userMax, ratio);
            else drawRatioDetails(ratio / 5, ratio * 5, ratio);
        }
    }

    // Intakes: just the ratio that gives the target speed at 80% power, pushing the drag if there is any
    function steadyRecommendation(ss, radius, load, target) {
        const n80 = A.ratioForSpeed(ss.wf, ss.Ts, load * radius, target.value, 0.8);
        let n = n80 ?? A.ratioForSpeed(ss.wf, ss.Ts, load * radius, target.value, 1);
        if (!n) {
            $("#recommendation").html("<b>No gear ratio reaches that speed while pushing this much drag.</b> Try more motors, a faster motor, or less squeeze.");
            return null;
        }
        const push = MechanismMath.maxMotorTorque(ss), holds = load * radius / push, limited = fmtR(n) < holds;
        if (!(push > 0)) {
            $("#recommendation").html("<b>No gear ratio works.</b> The current limit is below what the motors draw just to spin.");
            return null;
        }
        if (limited) n = holds * 1.05;  // a margin, so rounding the ratio can't stall it
        $("#recommendation").html(`Recommended gear ratio: about <b>${fmtR(n)}:1</b>, ` + (limited
            ? "the smallest that can push the drag within your current limit. It runs slower than your target speed."
            : !(load > 0) ? "which puts your target speed at 80% of the roller's free speed. The rest is spare for when a game piece slows it down."
            : `which reaches your target speed at ${n80 ? "80%" : "full"} power with a game piece in it.`));
        return { best: n, min: n, max: n };
    }

    // Everything else: sweep ratios, zoom the graph to the useful range, pick the fastest
    let graphData = null, wasPartial = false;
    function sweepRecommendation(p, ss, radius, load, target, key, holdLevel) {
        const userMin = num("#min-ratio"), userMax = num("#max-ratio");
        const manual = userMin > 0 && userMax > userMin;
        let [lo, hi] = manual ? [userMin, userMax] : [0.1, 1000];
        p.tmax = A.autoMaxTime(p, lo, hi);
        $("#tmax").val(formatValue(p.tmax, 2));
        let sweep = A.sweepRatios(p, lo, hi, 60);
        let fastest = Math.min(...sweep.map(s => s.time));
        if (!manual && Number.isFinite(fastest)) {
            // the interesting part: ratios within 4x of the fastest time, plus a margin either side
            const near = sweep.filter(s => s.time <= 4 * fastest).map(s => s.ratio);
            [lo, hi] = [Math.max(lo, Math.min(...near) / 1.5), Math.min(hi, Math.max(...near) * 1.5)];
            sweep = A.sweepRatios(p, lo, hi, 60);
            fastest = Math.min(...sweep.map(s => s.time));
        }
        // one that moves the load easily, or if none does, any that moves it
        const moves = A.recommendRange(sweep, r => holdLevel(r) !== "bad");
        let rec = A.recommendRange(sweep, r => holdLevel(r) === "ok") ?? moves;
        graphData = { sweep, lo, hi, fastest };

        // Flywheels need spare speed: never a bigger ratio than the one that reaches the goal at 80% power.
        // Fast ones get exactly that, as their spin-up time doesn't matter.
        const n80 = key === "flywheel" && rec && A.ratioForSpeed(ss.wf, ss.Ts, load * radius, target.value, 0.8);
        if (n80 && holdLevel(n80) !== "bad") {
            if (fastest < 0.5 || fmtR(rec.best) > fmtR(n80)) {
                $("#recommendation").html(`Recommended gear ratio: about <b>${fmtR(n80)}:1</b>. ` + (fastest < 0.5
                    ? "It spins up quickly at any nearby ratio, so this one is picked to hit your speed at 80% power."
                    : `About ${fmtR(rec.best)}:1 would spin up fastest, but it has too little spare speed, so this is the biggest ratio that still hits your speed at 80% power.`));
                return { best: n80, min: n80, max: n80, at80: true };
            }
            rec.max = Math.min(rec.max, n80);
        }
        if (!rec) {
            $("#recommendation").html(`<b>No gear ratio between ${fmtR(lo)}:1 and ${fmtR(hi)}:1 works.</b> The motors can't move this load, or can't reach the goal within ${nice(p.tmax)} s. Try more motors, a stronger motor, a higher current limit, or a lighter load.`);
            return null;
        }
        $("#recommendation").html(`Recommended gear ratio: about <b>${fmtR(rec.best)}:1</b>` +
            (fmtR(rec.max) > fmtR(rec.min) ? `. Anything from ${fmtR(rec.min)}:1 to ${fmtR(rec.max)}:1 is nearly as fast.` : ".") +
            (fmtR(moves.best) !== fmtR(rec.best) ? ` About ${fmtR(moves.best)}:1 would be fastest, but it would barely move the load, so this is the fastest ratio that moves it easily.` : ""));
        return rec;
    }

    // ---- Feedforward: V = kS + kG + kV·speed + kA·acceleration, from the motor model at this ratio ----
    function showFeedforward(f) {
        const kind = presetOf() ? presetOf().target.unitKind : "rot";
        const opts = $("#ff-u option").each((i, o) => { o.hidden = o.dataset.kind !== kind; });
        if ($("#ff-u option:selected")[0].hidden)
            $("#ff-u").val(opts.filter(`[data-kind=${kind}]`).first().val()).prop("selectedIndex", opts.index(opts.filter(`[data-kind=${kind}]`)[0]));
        const sel = $("#ff-u option:selected")[0], u = +sel.value, name = sel.dataset.name;
        const perUnit = kind === "lin" ? u / f.radius : u;  // output radians per display unit
        const kV = 12 * f.ratio / f.wf0 * perUnit;  // 12 V spins the motor at free speed
        const kA = 12 * f.mass * f.radius ** 2 / (f.Ts0 * f.eff * f.n * f.ratio) * perUnit;  // 12 V gives stall torque
        const rows = [
            ["kS", "measure it", "Raise the voltage slowly until it just starts to move"],
            ...(f.gravity ? [["kG", `${nice(f.kG)} V`, f.key === "arm" ? "Holds the arm level (use with cos of the arm angle)" : "Holds it still against gravity"]] : []),
            ["kV", `${nice(kV)} V per ${name}/s`, "Voltage per unit of speed"],
            ...(f.mass > 0 ? [["kA", `${nice(kA)} V per ${name}/s²`, "Voltage per unit of acceleration"]] : [])  // needs the weight, which intakes don't ask for
        ];
        $("#ff-table").html(rows.map(([k, v, why]) => `<tr><th>${k}</th><td>${v}</td><td><small class="hint">${why}</small></td></tr>`).join(""));
    }
    $("#ff-u").on("change", schedule);

    // ---- Graphs ----
    const GREEN = "#2e9e44", RED = "#c62828", BLUE = "#1f5fbf", ORANGE = "#e08600";
    // Log axes: label only 1, 2, 5 × 10^n so the ticks stay readable
    // Legend entries drawn as a short piece of the line itself, so dotted and dashed lines look that way
    // (Chart.js's "line" point style ignores the dash)
    function legendLine(ds) {
        const c = document.createElement("canvas"), x = c.getContext("2d");
        [c.width, c.height] = [30, 8];
        x.strokeStyle = ds.borderColor;
        x.lineWidth = ds.borderWidth ?? 2;
        x.setLineDash(ds.borderDash || []);
        x.beginPath(); x.moveTo(0, 4); x.lineTo(30, 4); x.stroke();
        return c;
    }
    const legendLines = chart => Chart.defaults.plugins.legend.labels.generateLabels(chart)
        .map(l => ({ ...l, pointStyle: legendLine(chart.data.datasets[l.datasetIndex]) }));
    const logTick = v => { const m = v / 10 ** Math.floor(Math.log10(v) + 1e-9); return [1, 2, 5].some(k => Math.abs(m - k) < 1e-6) ? v : ""; };

    function drawRatioGraph(rec, tmax, ratio, time) {
        if (!graphData) return;
        const { sweep, lo, hi } = graphData;
        const minR = ratio > 0 ? Math.min(lo, ratio / 1.2) : lo, maxR = ratio > 0 ? Math.max(hi, ratio * 1.2) : hi;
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
        drawRatioDetails(minR, maxR, ratio);
    }

    $("#details").on("toggle", function(){ if (this.open) schedule(); });  // the detail graphs are only drawn while open

    // The old Ratio page's graph, split up so each quantity gets its own readable axis
    function drawRatioDetails(minR, maxR, ratio) {
        detailCharts.forEach(c => c.destroy());
        detailCharts = [];
        if (!$("#details").prop("open") || !last || !(minR > 0 && maxR > minR)) return;
        const ratios = Array.from({ length: 61 }, (_, i) => minR * (maxR / minR) ** (i / 60));
        const vals = ratios.map(r => MechanismMath.calculateMechanismValues(last.ss, r));
        const series = (i, f = v => v) => ratios.map((x, k) => { const y = f(vals[k][i]); return { x, y: Number.isFinite(y) && y >= 0 ? y : null }; });
        const lin = presetOf() ? presetOf().target.unitKind === "lin" : false;
        const unit = sel => $(sel + " option:selected").text();
        const [fi, li] = lin ? [1, 4] : [0, 3];
        const [fu, lu] = lin ? ["#lin_f-u", "#lin_l-u"] : ["#rot_f-u", "#rot_l-u"];
        const flat = y => [{ x: minR, y }, { x: maxR, y }];
        const line = (label, data, color, extra) => ({ label, data, borderColor: color, backgroundColor: color, borderWidth: 2, pointRadius: 0, ...extra });
        const graphs = [
            ["ratio-speed", `Speed (${unit(fu)})`, [
                line("Free speed", series(fi), BLUE),
                ...(last.load > 0 ? [line("Loaded speed", series(li, v => v * num(lu) / num(fu)), GREEN)] : [])]],  // in the free speed's unit, to share the axis
            ["ratio-current", "Current per motor (A)", [line("Current per motor", series(5), ORANGE),
                ...(last.limit < Infinity ? [line("Current limit", flat(last.limit), ORANGE, { borderDash: [2, 3], borderWidth: 1 })] : [])]],
            ["ratio-volt", "Stall voltage (V)", [line("Stall voltage", series(6), "#7b3fa0"), line("Applied voltage", flat(last.ss.voltage), "#7b3fa0", { borderDash: [2, 3], borderWidth: 1 })]],
            ["ratio-eff", "Motor efficiency (%)", [line("Motor efficiency", series(7, v => v * 100), "#333")]],
        ];
        const font = { size: 14 };  // bigger than Chart.js's 12 px, to read easily
        for (const [id, title, datasets] of graphs.slice(0, last.load > 0 ? 4 : 1)) {  // the rest need a load
            const yMax = Math.max(...datasets.flatMap(d => d.data.map(p => p.y ?? 0))) * 1.05 || 1;
            if (ratio > 0) datasets.push(line("Your ratio", [{ x: ratio, y: 0 }, { x: ratio, y: yMax }], RED, { borderDash: [5, 5] }));
            detailCharts.push(new Chart(id, {
                type: "line",
                data: { datasets },
                options: {
                    aspectRatio: 1.6,
                    animation: { duration: 0 },
                    interaction: { mode: "nearest", axis: "x", intersect: false },
                    onClick: (e, _, chart) => setRatio(chart.scales.x.getValueForPixel(e.x)),
                    scales: {
                        x: { type: "logarithmic", min: minR, max: maxR, title: { display: true, text: "Gear ratio (X:1)", font },
                            ticks: { autoSkip: false, maxRotation: 0, callback: logTick, font } },
                        y: { min: 0, title: { display: true, text: title, font }, ticks: { font } }  // auto top, so the ticks land on round numbers
                    },
                    plugins: {
                        legend: { labels: { usePointStyle: true, pointStyleWidth: 34, generateLabels: legendLines, filter: item => item.text !== "Your ratio", font } },
                        tooltip: { filter: item => item.dataset.label !== "Your ratio",
                            callbacks: { title: items => `${fmtR(items[0].parsed.x)}:1 (click to use)`, label: item => `${item.dataset.label}: ${nice(item.parsed.y)}` } }
                    }
                }
            }));
        }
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
            line("Goal", flat(toDisp(p.target.value)), byPos ? BLUE : GREEN, "y", { borderDash: [6, 4] }),  // matches the line it targets
            line("Current per motor", series(sim.current, c => c / n), ORANGE, "y2"),
            ...(isFinite(limit) ? [line("Current limit", flat(limit), ORANGE, "y2", { borderDash: [2, 3], borderWidth: 1 })] : []),
            line("Acceleration", series(sim.a, a => a), "magenta", "y3", { hidden: true })
        );
        const units = { Position: posUnit, Speed: speedUnit, Goal: byPos ? posUnit : speedUnit, "Current per motor": "A", "Current limit": "A", Acceleration: "rad/s²" };
        if (simChart) simChart.destroy();
        simChart = new Chart("sim-graph", {
            type: "line",
            data: { datasets },
            options: {
                aspectRatio: innerWidth < 600 ? 1.2 : 3,  // full-width card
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
                    legend: { labels: { usePointStyle: true, pointStyleWidth: 34, generateLabels: legendLines, filter: item => item.text !== "Goal" } },
                    tooltip: { callbacks: { title: items => `t = ${items[0].parsed.x.toFixed(2)} s`,
                        label: item => `${item.dataset.label}: ${formatValue(item.parsed.y, 2)} ${units[item.dataset.label]}` } }
                }
            }
        });
    }

    // A current link stores only what the student changed on top of a preset's defaults (the arm when it names none).
    // Apply that preset now: url_query runs next, puts the link's values on top, and only then starts writing the link.
    if (!isLegacyLink) {
        const linkPreset = initialParams.get("preset");
        applyPreset(Object.hasOwn(P, linkPreset) ? linkPreset : "arm");
        followRecommendation = !initialParams.get("rat");  // applyPreset turned it on; a link's own ratio wins
    }

    // ---- Start-up: after calculators.js has restored any URL state ----
    setTimeout(() => {
        updateGoal();
        fitLabels();
        if (hasSavedState) {
            relabel($("#preset").val());
            legacyDefaults.forEach(el => el.trigger("change"));
            restored = true;
            applyLegacyRatio();
            // old Startup links stored the ratio as sim-ratio
            if ($("#sim-ratio").val() && !$("#rat").val()) {
                followRecommendation = false;
                $("#rat").val($("#sim-ratio").val());
            }
            schedule();
        }
    });
});
