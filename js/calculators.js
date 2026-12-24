$(function(){

    $("select[id$=-u]").each((i, el) => $(el).data("unit-factor", $(el).val())).on("change", update_units);

    $("button.header-button.docs").on("click", function(){
        window.open("docs/" + $(this).attr("data-link") + ".pdf", "_blank");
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
        background: "#405a3f",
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
        $("a.fun-logo, a.contact").on("click", e => e.preventDefault());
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

// Numbers of the cylinders/motors in use. The list comes from the link and goes into the page's HTML: whole numbers only
function list_ids(sel){
    let ids = [];
    try { ids = JSON.parse($(sel).val()); } catch { /* damaged link: empty list */ }
    ids = Array.isArray(ids) ? ids.filter(n => Number.isSafeInteger(n) && n > 0) : [];
    return [0, ...new Set(ids)];
}

function url_query(){
    var params = new URLSearchParams(window.location.search);
    $("input.title").val(params.get(""));
    for ([key, val] of params.entries()) {
        if (!key || !val) continue;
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
    $("input, select").on("change", url_query_set);
    $("input.title").trigger("change");
}

function url_query_set(){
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
    window.history.replaceState({}, "", "?" + params.toString());
}