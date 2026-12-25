// The three cases have the same cards but keep their own values (ids btwn-*, cant-*, twist-*, as saved links store them)
const CASES = ["btwn", "cant", "twist"];
const LABELS = {E: "Young's modulus", G: "shear modulus", hex: "hex size", od: "outer diameter", width: "width", height: "height",
    thick: "wall thickness", I: "area moment of inertia", J: "torsional constant", l: "length", a: "load position", F: "force", T: "torque", s: "bearing spacing"};
const DIMENSIONS = {"Hex": ["hex"], "Round": ["od"], "Round Tube": ["od", "thick"], "Rectangle": ["width", "height"],
    "Rectangular Tube": ["width", "height", "thick"]};

// Corrected materials: links store the values, so put the new ones in the link before the page reads it
const CORRECTED_MATERIALS = {"[206,70,7.84]": "[206,80,7.84]"};
(() => {
    const params = new URLSearchParams(window.location.search), old = CASES.filter(c => CORRECTED_MATERIALS[params.get(c + "-mat")]);
    if (!old.length) return;
    old.forEach(c => params.set(c + "-mat", CORRECTED_MATERIALS[params.get(c + "-mat")]));
    window.history.replaceState({}, "", "?" + params.toString() + window.location.hash);
})();

// Runs before calculators.js's ready handler (script order in the page), which needs the fields to exist
$(function(){

    $("template").each(function(){
        for (const c of CASES) {
            const box = $(`<div class="case" data-case="${c}">`).html(this.innerHTML.replaceAll("P-", c + "-"));
            box.find("[data-for]").not(`[data-for~=${c}]`).remove();
            // unused by this case, but kept so links holding a value for it still load it
            box.find(`[data-hide~=${c}]`).removeAttr("data-sect").hide();
            $(this).before(box);
        }
    });

    $.ajax({url: "../ref/materials.json", dataType: "json", async: false, success: materials => {
        for (const [name, values] of Object.entries(materials).reverse())
            $("select.material").prepend($("<option>").val(`[${values}]`).text(name));
        $("select.material").prop("selectedIndex", 0);
    }});

    // Old pages didn't save which tab was open: show the case whose load was filled in last
    const params = [...new URLSearchParams(window.location.search)];
    const filled = params.filter(([k, v]) => v && /^(btwn|cant|twist)-[laFT]$/.test(k)).pop();
    if (filled && !params.some(([k]) => k.endsWith("-select")))
        $(`#${filled[0].split("-")[0]}-select`).prop("checked", true);

    $("button.preset-card").on("click", function(){
        $(`#${$(this).data("case")}-select`).prop("checked", true).trigger("change");
    });

    // on document: runs after the unit conversion bound to the field itself
    $(document).on("change", "input, select", update);
    // Custom starts from the values already there; put them in the link too, or it would open with other ones
    $(document).on("change", "select.material, select.cross_section", function(){
        if (this.value !== "Custom") return;
        const c = this.id.split("-")[0], ids = this.id.endsWith("-mat") ? ["E", "G", "dens-u", "dens"] : ["A", "I", "J"];
        ids.forEach(id => $(`#${c}-${id}`).trigger("change"));
    });
    update();

});

function update() {
    const shown = $("input[name=tab]:checked").attr("id").split("-")[0];
    $("button.preset-card").each(function(){ $(this).toggleClass("selected", $(this).data("case") === shown).attr("aria-pressed", $(this).data("case") === shown); });
    $("div.case").each(function(){ $(this).toggle($(this).data("case") === shown); });
    CASES.forEach(updateCase);
}

// 2 decimals, or 3 significant figures below 1
const round = v => +(Math.abs(v) < 1 ? v.toPrecision(3) : v.toFixed(2));

function updateCase(c) {
    const field = id => $(`#${c}-${id}`);
    const num = id => parseFloat(field(id).val());
    const si = id => num(id) * field(id + "-u").val();
    const twist = c === "twist";
    const show = (id, value) => field(id).val(Number.isFinite(value) ? round(value / (field(id + "-u").val() || 1)) : "");
    const say = id => `<b>${field(id).val()}${twist && id === "del" ? "°" : " " + field(id + "-u").find("option:selected").text()}</b>`;

    // True when the key differs from last time. Old links can list custom values before "Custom" itself, so
    // filled-in values are only rewritten when what they come from changes.
    const changed = (id, key) => { const was = field(id).data("from"); field(id).data("from", key); return was !== key; };

    // Material: a listed one fills in its values, Custom reads them
    const custom = field("mat").val() === "Custom";
    let E = num("E"), G = num("G"), density = si("dens");
    if (!custom) {
        [E, G, density] = JSON.parse(field("mat").val());
        if (changed("mat", field("mat").val() + field("dens-u").val())) {
            field("E").val(E);
            field("G").val(G);
            field("dens").val(+(density / field("dens-u").val()).toFixed(3));
        }
    }
    field("E").add(field("G")).add(field("dens")).prop("readOnly", !custom);

    // Cross-section: a listed shape also fills in A, I and J, so switching to Custom starts from them
    const type = field("sect").val(), dims = DIMENSIONS[type];
    $(`div.case[data-case=${c}] [data-sect]`).each(function(){ $(this).toggle($(this).data("sect").split(",").includes(type)); });
    let section = {A: num("A"), I: num("I"), J: num("J")};
    if (dims) {
        section = sectionProps(type, Object.fromEntries(dims.map(id => [id, si(id)])));
        if (changed("sect", JSON.stringify(section))) for (const id of ["A", "I", "J"]) field(id).val(section ? +(section[id] < 1000 ? section[id].toPrecision(4) : section[id].toFixed(0)) : "");
    }

    const bearings = field("hold").val() === "bearings", spaced = bearings && c === "cant";
    $(`div.case[data-case=${c}] [data-hold]`).each(function(){ $(this).toggle(($(this).data("hold") === "bearings") === bearings); });

    const needs = [...(custom ? [twist ? "G" : "E"] : []), ...(dims || [twist ? "J" : "I"]), ...(twist ? ["l", "T"] : ["l", "a", "F"]), ...(spaced ? ["s"] : [])];
    const missing = needs.filter(id => field(id).val() === "");
    $(`div.case[data-case=${c}] input`).removeClass("need");
    missing.forEach(id => field(id).addClass("need"));

    if ($(`div.case[data-case=${c}]`).css("display") !== "none" && !inputsOk(`#${c}-del, #${c}-weight`, [
        !twist && outOfOrder(c + "-a", c + "-l"),
        !section && dims?.includes("thick") && dims.every(id => num(id) > 0)
            && [[c + "-thick"], "The wall is too thick for this tube: the two sides would overlap."]
    ])) return;

    // a can be past l only by rounding here: inputsOk refuses the rest
    const l = si("l"), a = Math.min(si("a"), l), s = spaced ? si("s") : 0;

    let problem = "";
    if (missing.length) problem = `Fill in the ${missing.map(id => LABELS[id]).join(", ")}.`;
    else if (!section) problem = dims.includes("thick") && dims.every(id => num(id) > 0)
        ? "The wall is too thick for this tube: the two sides would overlap." : "The cross-section size must be more than 0.";
    else if (needs.some(id => num(id) < 0) || !(l > 0) || (spaced && !(s > 0)) || !((twist ? G * section.J : E * section.I) > 0))
        problem = "Lengths, material and cross-section values must be more than 0, and loads can't be negative.";

    const I = section && section.I * 1e-12, J = section && section.J * 1e-12;
    const del = problem ? NaN : twist ? twistAngle(si("T"), l, G * 1e9, J)
        : spaced ? bendOverhang(si("F"), l, a, s, E * 1e9, I)
        : (c === "cant" ? bendCantilever : bearings ? bendBetweenBearings : bendBetween)(si("F"), l, a, E * 1e9, I);
    show("del", del);
    field("bends").toggle(!twist && del > 0.01 * l);
    show("weight", section && l > 0 ? (l + s) * section.A * 1e-6 * density * 1000 : NaN);

    const most = c === "btwn" || spaced;  // elsewhere it is always the free end
    const answer = twist ? "The end of the beam twists" : most ? "The beam bends" : "The end of the beam bends";
    field("answer").html(problem ? "" : `${answer} ${say("del")}${most ? " where it moves most" : ""}.`).toggle(!problem);
    field("problem").text(problem).toggle(problem !== "");
}
