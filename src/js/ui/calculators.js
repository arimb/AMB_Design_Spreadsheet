// Links only store the fields the student changed, so a link means "these values, plus the defaults of its day".
// The link's version is the key holding the page title: ?2=Title&... Old pages used ?=Title (version 1), and each
// page restores the old defaults for those links (see CLAUDE.md before changing any default, id or option value).
const LINK_VERSION = "2";
const isVersionKey = key => /^\d+$/.test(key);
const linkVersion = (() => {
    const keys = [...new URLSearchParams(window.location.search).keys()];
    return keys.length ? +(keys.find(isVersionKey) || 1) : +LINK_VERSION;
})();
const isLegacyLink = linkVersion < 2;
// Set while a page fills in its own defaults, so they don't get written into the link as if the student changed them
let linkWritesPaused = false;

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

    $("button.header-button.docs").on("click", function(){
        window.open("../docs/" + $(this).attr("data-link") + ".pdf", "_blank");
    });

    $("button.header-button.imperial").on("click", () => $("option.imperial").each((i,el) => $(el).prop("selected", true).parent().trigger("change")));
    $("button.header-button.metric").on("click", () => $("option.metric").each((i,el) => $(el).prop("selected", true).parent().trigger("change")));

    $("button.copy-link").on("click", () => {
        let link = window.location.href;
        if (!link.includes("ambcalc"))
            link = "https://ambcalc.com/" + link.split("/").pop().replace(".html", "");
        navigator.clipboard.writeText(link);
        
        $("html, button.copy-link").addClass("wait");
        setTimeout(() => {
            $("html, button.copy-link").removeClass("wait");
        }, 1000);
    })

    $("button.reset").on("click", () => window.location.href = window.location.href.split("?")[0]);

    $("[data-tipso]").tipso({
        width: null,
        maxWidth: 300,
        background: "#1d2621",
        color: "#fff",
        speed: 200
    });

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

    let userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.indexOf(' electron/') > -1) {
        $("a.contact").on("click", e => e.preventDefault());
    }

    // window.onbeforeunload = function() {
    //     return "Refreshing or leaving this page will reset it. Are you sure you want to continue?";
    // }

    setTimeout(url_query);
    
});

function update_units(){
    let input = $(this).siblings("input#" + $(this).prop("id").split("-").slice(0, -1).join("-"));
    if (input.val() !== "") {
        let old_val = parseFloat(input.val());
        if (input.data("full-val") && +(+(input.data("full-val") || 0).toFixed(3)) === old_val)
            old_val = input.data("full-val");
        let new_val = old_val * $(this).data("unit-factor") / $(this).val();
        input.val(+(new_val.toFixed(3))).data("full-val", new_val).trigger("change");
    }
    $(this).data("unit-factor", $(this).val());
}

function url_query(){
    var params = new URLSearchParams(window.location.search);
    $("input.title").val(params.get([...params.keys()].find(isVersionKey) ?? ""));
    for ([key, val] of params.entries()) {
        if (!key || isVersionKey(key)) continue;
        // old pages ignored blank values (showing the default), so old links keep doing that; a blank select means nothing
        if (val === "" && (isLegacyLink || $("#" + key).is("select, [type=radio], [type=checkbox]"))) continue;
        console.log("Setting", key, "to", val);
        let input = $("#" + key);
        if (val === "^")
            input.prop("checked", true);
        else if (val === "$")
            input.prop("checked", false);
        else
            input.val(val);
        
        if (key.endsWith("-u"))
            input.data("unit-factor", val);
        input.trigger("change");
    }
    // "input" too: change only fires on leaving the field, so a reload right after typing would lose the edit
    $("input, select").on("input change", url_query_set);
    $("input.title").trigger("change");
}

function url_query_set(){
    if (linkWritesPaused) return;
    var params = new URLSearchParams(window.location.search);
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
    window.history.replaceState({}, "", "?" + new URLSearchParams([[LINK_VERSION, title], ...rest]).toString());
}