// Reduction Swap page; the search is in reduction_swap_math.js. Lengths are inches inside, unit menus give in per unit.
const num = id => parseFloat($("#" + id).val());
const ROWS_AT_ONCE = 1000;  // more table rows than this at a time freeze the page
const mode = () => $("input[name=current]:checked").prop("id");

$(function(){

    $("input[name=current]").on("change", function(){
        $("div.input").hide();
        $("div.input." + mode()).show();
    }).trigger("change");

    const schedule = scheduled(calculate, () => {
        $("table, #more, .warnings .warn").hide();
        $("#loading").show();
    });
    $("input, select").on("change", schedule);
    schedule();

});

// C-C distance of the current reduction, from whichever way step 1 gives it
function currentCC() {
    const gearCC = (parseInt($("#g1").val()) + parseInt($("#g2").val())) / (2 * num("g_dp"));
    $("#g_cc").val(gearCC > 0 ? +((gearCC / num("g_cc-u")).toFixed(3)) : "");
    const beltCCval = beltCC(num("pitch") * num("pitch-u"), num("p1"), num("p2"), parseInt($("#links").val()));
    $("#belt_cc").val(beltCCval > 0 ? +((beltCCval / num("belt_cc-u")).toFixed(3)) : "");
    return { gears: gearCC, belt: beltCCval, dist: num("dist_cc") * num("dist_cc-u") }[mode()];
}

async function calculate(paused){
    const parts = ["g", "p3", "p5", "s25", "s35"];
    // a part that isn't tried doesn't use its range
    parts.forEach(key => $(`#${key}_min, #${key}_max`).prop("disabled", !$(`#${key}_enable`).prop("checked")));
    if (!inputsOk("#g_cc, #belt_cc", parts.map(key => outOfOrder(key + "_min", key + "_max")))) return;

    const cc = currentCC(), ratio = num("ratio");
    const unitMenu = $(`#${mode() === "gears" ? "g" : mode()}_cc-u`), unit = +unitMenu.val();
    const unitText = unitMenu.children("option:selected").text();
    $(".cc-unit").text(`C-C (${unitText})`);
    $(".dev-unit").text(`C-C deviation (${unitText})`);

    const ranges = {};
    for (const key of parts)
        if ($(`#${key}_enable`).prop("checked"))
            ranges[key] = { min: parseInt($(`#${key}_min`).val()), max: parseInt($(`#${key}_max`).val()) };

    const ready = cc > 0 && ratio > 0;
    let options = [];
    if (ready) {
        const search = searchSwaps(cc, (num("dist_dev") || 0) * num("dist_dev-u"), ratio, num("ratio_dev") || 0, ranges);
        let step;
        while (!(step = search.next()).done) if (await paused()) return;
        options = step.value;
    }

    const rowHtml = el => {
        const odd = el[0].includes("Chain") && el[5] % 2 === 1;
        const close = teethMayHit(SWAP_PARTS.find(p => p.name === el[0]).pitch, el[1], el[2], el[4]);
        return `<tr>
            <td>${el[0]}</td>
            <td>${el[1]}</td>
            <td>${el[2]}</td>
            <td>${+(el[3].toFixed(2))} : 1</td>
            <td${odd ? ' class="odd" title="Odd number of links: needs a half link"' : ""}>${el[5]}${odd ? " (odd)" : ""}</td>
            <td>${+((el[4] / unit).toFixed(3))}${close ? ' <span class="close">(teeth may hit)</span>' : ""}</td>
            <td>${+(((el[4] - cc) / unit).toFixed(3))}</td>
        </tr>`;
    };
    let shown = 0;
    const showMore = () => {
        $("tbody").append(options.slice(shown, shown += ROWS_AT_ONCE).map(rowHtml).join(""));
        $("#more").toggle(options.length > shown).text(`Show more (${options.length - shown} left)`);
    };
    $("tbody").empty();
    $("#more").off("click").on("click", showMore);
    showMore();
    $("#loading").hide();
    $("table").toggle(options.length > 0);
    $("#no_cc").toggle(!(cc > 0));
    $("#no_ratio").toggle(!(ratio > 0));
    $("#no_options").toggle(ready && options.length === 0);
}
