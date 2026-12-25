// Links only store the fields the student changed, so a link means "these values, plus the defaults of its day".
// The link's version is the key holding the page title: ?2=Title&... Old pages used ?=Title (version 1), and each
// page restores the old defaults for those links (see CLAUDE.md before changing any default, id or option value).
const LINK_VERSION = "2";
const isVersionKey = key => /^\d+$/.test(key);
// Tags other sites add when a page is shared: not part of the link (they would make it look like an old one)
(() => {
    const params = new URLSearchParams(window.location.search);
    const tags = [...params.keys()].filter(k => /^(utm_.*|(fb|g|dc|ms|y|tt)clid|gbraid|wbraid|igshid|igsh|mc_cid|mc_eid|_gl)$/.test(k));
    if (!tags.length) return;
    tags.forEach(k => params.delete(k));
    window.history.replaceState({}, "", window.location.pathname + (params.size ? "?" + params : "") + window.location.hash);
})();
const linkVersion = (() => {
    const keys = [...new URLSearchParams(window.location.search).keys()];
    return keys.length ? +(keys.find(isVersionKey) || 1) : +LINK_VERSION;
})();
const isLegacyLink = linkVersion < 2;
// Set while a page fills in its own defaults, so they don't get written into the link as if the student changed them
let linkWritesPaused = false;
// True while url_query fills the page in from the link
let linkLoading = false;

// Browsers ignore address changes past about 200 in 10 s, and picking a mechanism type makes over 50. So the link is
// kept here and written to the address bar right away, then at most every 150 ms.
let unsavedLink = null, linkTimer = null;
const currentLink = () => new URLSearchParams(unsavedLink ?? window.location.search);
function saveLink(params) {
    unsavedLink = params.toString();
    if (linkTimer) return;
    writeLink();
    linkTimer = setTimeout(() => { linkTimer = null; writeLink(); }, 150);
}
function writeLink() {
    if (unsavedLink !== null) window.history.replaceState({}, "", "?" + unsavedLink);
    unsavedLink = null;
}
// Puts fields the page itself filled in into the link, after the mode or unit now being changed: a link loads in order,
// so before it they would be recalculated or converted again
const saveFields = sel => setTimeout(() => $(sel).each(url_query_set));
function dropLinkParams(keys) {
    const params = currentLink();
    keys.forEach(k => params.delete(k));
    saveLink(params);
}

// Motors no longer legal in FRC: left out of the list, but links that use them still work
const RETIRED_MOTORS = ["Dynamo"];
const motorOption = name => $("<option>").text(name).prop("hidden", RETIRED_MOTORS.includes(name));

// Renamed motors: put the new name in the link before the page reads it
const RENAMED_MOTORS = { "Minion FOC": "Minion Adv Hall" };
(() => {
    const params = new URLSearchParams(window.location.search), name = RENAMED_MOTORS[params.get("motor")];
    if (!name) return;
    params.set("motor", name);
    window.history.replaceState({}, "", "?" + params.toString() + window.location.hash);
})();

// Old pages restored motor specs listed after the motor even for a stock motor (left over from an earlier
// Custom pick), and computed with them. Returns those [id, value] pairs; the page shows them as Custom.
function legacyMotorSpecs(params) {
    const list = [...params.entries()], last = list.map(([k]) => k).lastIndexOf("motor");
    return list.slice(last + 1).filter(([k, v]) => v && ["mot_wf", "mot_ts", "mot_ts-u", "mot_if", "mot_is"].includes(k));
}
function applyLegacyMotorSpecs(params) {
    const specs = legacyMotorSpecs(params);
    if (!specs.length || $("#motor").val() === "Custom") return;
    $("#motor").val("Custom").trigger("change");
    for (const [k, v] of specs) $("#" + k).val(v).data("unit-factor", v).trigger("change");
}

$(function(){

    $("select[id$=-u]").each((i, el) => $(el).data("unit-factor", $(el).val())).on("change", update_units);

    $("button.header-button.imperial").on("click", () => $("option.imperial").each((i,el) => $(el).prop("selected", true).parent().trigger("change")));
    $("button.header-button.metric").on("click", () => $("option.metric").each((i,el) => $(el).prop("selected", true).parent().trigger("change")));

    let copyTimer;
    $("button.copy-link").attr("aria-live", "polite").on("click", async function(){
        writeLink();
        let link = window.location.href;
        const { hostname, pathname, search, hash } = window.location;
        if (!hostname.includes("ambcalc"))
            link = "https://ambcalc.com/" + pathname.replace(/\/+$/, "").split("/").pop().replace(".html", "") + search + hash;
        let copied = true;
        try { await navigator.clipboard.writeText(link); } catch { copied = false; }
        this.style.minWidth = this.offsetWidth + "px";  // the shorter text must not shift the buttons beside it
        $(this).text(copied ? "COPIED!" : "COPY FAILED");
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => $(this).text("COPY LINK"), 1500);
    })

    // Text that isn't a number leaves the field's value blank, so typing or deleting it may not fire a change
    $("main").on("focusout keydown", "input[type=number]", function(e){
        if (e.type === "keydown" && e.key !== "Enter") return;
        if (this.validity.badInput || ($(this).hasClass("bad") && this.value === "")) $(this).trigger("change");
    });

    // back to the defaults, but of the mechanism type picked (only that page has one)
    $("button.reset").on("click", () => {
        const preset = $("#preset").val();
        window.location.href = window.location.href.split(/[?#]/)[0] + (preset ? "?" + new URLSearchParams([[LINK_VERSION, ""], ["preset", preset]]) : "");
    });

    $("[data-tipso]").tipso({
        width: null,
        maxWidth: 300,
        background: "#1d2621",
        color: "#fff",
        speed: 200
    });

    // tooltips open on keyboard focus / tap too, not just hover
    $(document).on("focusin", "span.tip", function(){ $(this).tipso("show"); }).on("focusout", "span.tip", function(){ $(this).tipso("hide"); });

    $(".tipso-onload[data-tipso]").tipso("show").mouseover(function(){ $(this).tipso("hide").tipso("destroy"); });

    $("input.title").on("change", function(){
        if ($(this).val().match(/[^A-Za-zÀ-ȕ0-9 ]/)) {
            alert("The title cannot contain special characters.");
            $(this).val($(this).data("prev-val"));
        } else {
            let title = document.title.split(" - ").slice(-2).join(" - ");
            if ($(this).val() === "") {
                document.title = title;
            } else {
                document.title = $(this).val() + " - " + title;
            }
            $(this).data("prev-val", $(this).val());
        }
    });

    // window.onbeforeunload = function() {
    //     return "Refreshing or leaving this page will reset it. Are you sure you want to continue?";
    // }

    nameUnitMenus();
    setTimeout(url_query);
    
});

// The name a message uses for a field
function fieldName(el){
    const label = $(`label[for="${el.id}"]`)[0] || $(el).closest(".field").find("label")[0];
    // innerText skips the hidden half of "Sprocket/Pulley" labels, but is empty inside a closed dropdown
    const name = $(el).attr("aria-label") || label?.innerText || label?.textContent || "This value";
    return name.trim();
}

// Screen readers: a unit menu has no label of its own, so it is named after its field
function nameUnitMenus(){
    $("select[id$=-u]").each((i, el) => {
        const input = $("input#" + el.id.slice(0, -2))[0];
        if (input) $(el).attr("aria-label", fieldName(input) + " unit");
    });
}

const fieldProblem = el => inputProblem({value: el.value, badInput: el.validity.badInput, min: el.min, max: el.max, step: el.step, above: el.dataset.above});

// Lists the checks under an answer, each {level, text}: errors first, then warnings, notes and passed checks
const CHECK_MARKS = { bad: "✗", warn: "⚠", info: "ℹ", ok: "✓" };
function showChecks(checks){
    const order = Object.keys(CHECK_MARKS);
    $("#checks").html([...checks].sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level))
        .map(c => `<li class="${c.level}"><span class="mark">${CHECK_MARKS[c.level]}</span>${c.text}</li>`).join(""));
}

// Checks the limits of every field in use (not a result, not switched off or hidden by the page; a closed dropdown
// still counts). Bad ones are outlined and explained in the answer card, never changed. When this returns false the
// page must not calculate: the results are hidden (calculators.css) and the fields in `clear` are blanked.
// extra: problems between fields, each [ids, message] or something falsy. scope: "main", or a [data-own-check] part of
// the page that is checked by itself.
function inputsOk(clear, extra = [], scope = "main"){
    const root = $(scope), own = el => $(el).closest("[data-own-check], main").is(root);
    const inUse = el => own(el) && !el.readOnly && !el.disabled && !$(el).hasClass("result")
        && ![el, ...$(el).parents()].some(p => getComputedStyle(p).display === "none");
    const bad = new Map();
    root.find("input[type=number]").each((i, el) => {
        const problem = fieldProblem(el);
        if (problem && inUse(el)) bad.set(el, `${fieldName(el)} ${problem}`);
    });
    for (const [ids, text] of extra.filter(Boolean)) {
        const els = ids.map(id => document.getElementById(id));
        if (els.every(el => inUse(el) && !bad.has(el))) els.forEach(el => bad.set(el, text));
    }
    root.find("input[type=number]").filter((i, el) => own(el)).each((i, el) => {
        if (bad.has(el) && !$(el).hasClass("bad")) $(el).parents("details").prop("open", true);
        $(el).toggleClass("bad", bad.has(el)).attr("aria-invalid", bad.has(el) ? "true" : null);
    });
    const box = root.find(".input-errors").filter((i, el) => own(el)), texts = [...new Set(bad.values())];
    if (box.data("shown") !== texts.join()) box.data("shown", texts.join()).html(texts.map(t => $("<p>").text(t)));
    // phones show each message under its field too, as the answer card is often off screen (calculators.css)
    root.find("small.field-error").filter((i, el) => own(el)).remove();
    texts.forEach(text => $("<small class='field-error'>").text(text).insertAfter($([...bad.keys()].find(el => bad.get(el) === text)).closest("div.field")));
    root.toggleClass("bad-inputs", bad.size > 0);
    if (bad.size) $(clear).val("");
    return !bad.size;
}

// An `extra` problem for inputsOk when field `lo` is more than field `hi` (strict: or equal). Blank fields have no order.
function outOfOrder(lo, hi, strict = false, inUnits = (v, unit) => v * unit){
    const [a, b] = [lo, hi].map(id => $("#" + id).val() === "" ? NaN : inUnits($("#" + id).val(), $(`#${id}-u`).val() ?? 1));
    // switching units rounds to 3 decimals, which can push equal values apart by half a step each
    const rounding = 0.00051 * (inUnits(1, $(`#${lo}-u`).val() ?? 1) + inUnits(1, $(`#${hi}-u`).val() ?? 1));
    if (!(strict ? a >= b : a > b + rounding)) return null;
    const name = id => fieldName(document.getElementById(id));
    return [[lo, hi], `${name(lo)} ${strict ? "must be less than" : "can't be more than"} ${name(hi)}.`];
}

// Returns a function that runs `calculate` 30 ms after its last call, so a burst of changes (a link loading) calculates once.
// For calculations that can take seconds: `if (await paused()) return;` in the loop lets the page respond every 100 ms,
// calls showLoading after 1 s, and is true once the inputs have changed, when this run must stop.
function scheduled(calculate, showLoading){
    let run = 0, timer, busy = false, stoppedByTyping = false;
    function schedule(){
        run++;
        stoppedByTyping = false;
        clearTimeout(timer);
        timer = setTimeout(async () => {
            const thisRun = run, start = performance.now();
            let lastPause = start;
            busy = true;
            await calculate(async () => {
                if (performance.now() - lastPause > 100) {
                    if (performance.now() - start > 1000) showLoading();
                    await new Promise(resolve => setTimeout(resolve));
                    lastPause = performance.now();
                }
                return run !== thisRun;
            });
            if (run === thisRun) busy = false;
        }, 30);
    }
    // Half-typed values must not get into a calculation that is still going: stop it, and start over once the field
    // is done (on its change, or here when it ends up unchanged)
    $("main").on("input", "input", () => { if (busy) { run++; stoppedByTyping = true; } })
        .on("focusout", "input", () => { if (stoppedByTyping) schedule(); });
    return schedule;
}

// 3 decimals, or 3 significant digits below 1, where decimals would round a small value away
const roundUnit = v => +(Math.abs(v) < 1 ? v.toPrecision(3) : v.toFixed(3));
// true when the field still shows the rounded form of the unrounded value kept in data("full-val")
const showsFullVal = (full, shown) => [roundUnit(+full), +(+full).toFixed(3)].includes(shown);

function update_units(){
    let input = $(this).siblings("input#" + $(this).prop("id").split("-").slice(0, -1).join("-"));
    if (input.val() !== "") {
        let old_val = parseFloat(input.val());
        if (input.data("full-val") && showsFullVal(input.data("full-val"), old_val))
            old_val = input.data("full-val");
        // Unit options hold the size of the unit, except on the gearbox page: there they hold how many fit in an inch,
        // and saved links store those values
        const factor = $(this).data("unit-factor") / $(this).val();
        let new_val = $(this).closest("[data-units-per-inch]").length ? old_val / factor : old_val * factor;
        input.val(roundUnit(new_val)).data("full-val", new_val).trigger("change");
    }
    $(this).data("unit-factor", $(this).val());
}

function url_query(){
    var params = new URLSearchParams(window.location.search);
    $("input.title").val(params.get([...params.keys()].find(isVersionKey) ?? ""));
    linkLoading = true;
    for (const [key, val] of params.entries()) {
        if (!key || isVersionKey(key)) continue;
        const input = $(document.getElementById(key));
        if (!input.length) continue;
        // old pages ignored blank values (showing the default), so old links keep doing that; a blank select means nothing
        if (val === "" && (isLegacyLink || input.is("select, [type=radio], [type=checkbox]"))) continue;
        console.log("Setting", key, "to", val);
        if (val === "^")
            input.prop("checked", true);
        else if (val === "$")
            input.prop("checked", false);
        else {
            const before = input.val();
            input.val(val);
            if (input.is("select") && input.val() === null) input.val(before);  // a damaged link: no such option
        }
        
        if (key.endsWith("-u"))
            input.data("unit-factor", input.val());
        // one damaged value must not stop the rest from loading, or later edits from being saved
        try { input.trigger("change"); } catch (error) { console.error(key, error); }
    }
    linkLoading = false;
    // "input" too: change only fires on leaving the field, so a reload right after typing would lose the edit
    $("input, select").on("input change", url_query_set);
    $("input.title").trigger("change");
}

function url_query_set(){
    if (linkWritesPaused) return;
    var params = currentLink();
    let type = $(this).prop("type");
    params.delete(this.id);
    if (type === "radio" || type === "checkbox") {
        if ($(this).prop("checked")) {
            params.set(this.id, "^");
            if (type === "radio")
                $("input[name=" + this.name + "]:not(:checked)").each(function(){params.delete(this.id)});
        } else if (type === "checkbox")
            params.set(this.id, "$");
    } else {
        params.set(this.id, this.value);
    }
    // the title goes first, under the current version's key
    const title = $("input.title").val() ?? "";
    const rest = [...params].filter(([k]) => k && !isVersionKey(k));
    saveLink(new URLSearchParams([[LINK_VERSION, title], ...rest]));
}