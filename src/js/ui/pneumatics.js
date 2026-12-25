// Cylinders are added at run time; their fields are named <field><n> (bore1, units1, ...) and #num-cyls lists
// the n in use as JSON, starting with the unused 0 ("[0,1,2]"). Links store those ids, so keep them.
let chart;

// The list comes from the link and goes into the page's HTML: whole numbers only
function cylIds() {
    let ids = [];
    try { ids = JSON.parse($("input#num-cyls").val()); } catch { /* damaged link: no cylinders */ }
    ids = Array.isArray(ids) ? ids.filter(n => Number.isSafeInteger(n) && n > 0) : [];
    return [0, ...new Set(ids)];
}

$(function(){

    const schedule = scheduled(update);

    function insert_cyl(i){
        $("div.cyl-list").append(
            `<div class="cyl" id="${i}">
                <div class="cyl-head">
                    <input id="name${i}" class="name" type="text" size="1" placeholder="Cylinder ${i}" aria-label="Cylinder ${i} name">
                    <select id="units${i}" class="units" aria-label="Length unit">
                        <option value="1" class="imperial">inch</option>
                        <option value="0.03937" class="metric">mm</option>
                    </select>
                    <button class="delete" title="Remove this cylinder" aria-label="Remove this cylinder">✕</button>
                </div>
                <div class="field">
                    <label for="bore${i}">Bore</label>
                    <input id="bore${i}" class="bore dist" aria-label="Cylinder ${i} bore" type="number" step="any" min="0" data-above="0"><span class="unit"></span><span class="tip tipso-nounderline" tabindex="0" data-tipso="Inside diameter of the cylinder body">ⓘ</span>
                </div>
                <div class="field">
                    <label for="rod${i}">Rod</label>
                    <input id="rod${i}" class="rod dist" aria-label="Cylinder ${i} rod" type="number" step="any" min="0"><span class="unit"></span><span class="tip tipso-nounderline" tabindex="0" data-tipso="Diameter of the piston rod">ⓘ</span>
                </div>
                <div class="field">
                    <label for="stroke${i}">Stroke</label>
                    <input id="stroke${i}" class="stroke dist" aria-label="Cylinder ${i} stroke" type="number" step="any" min="0" data-above="0"><span class="unit"></span><span class="tip tipso-nounderline" tabindex="0" data-tipso="How far the rod travels. For identical cylinders that move together, add up their strokes.">ⓘ</span>
                </div>
                <div class="field">
                    <label for="ppush${i}">Push pressure</label>
                    <input id="ppush${i}" class="ppush" aria-label="Cylinder ${i} push pressure" type="number" step="any" min="0" max="60" value="60"><span class="unit">psig</span><span class="tip tipso-nounderline" tabindex="0" data-tipso="Working pressure used to extend the cylinder (60 psig at most in FRC)">ⓘ</span>
                </div>
                <div class="field">
                    <label>Push force</label>
                    <input class="fpush" aria-label="Cylinder ${i} push force" type="number" readonly><span class="unit force-unit">lbs</span><span class="tip tipso-nounderline" tabindex="0" data-tipso="Force while extending: bore area × push pressure">ⓘ</span>
                </div>
                <div class="field">
                    <label for="ppull${i}">Pull pressure</label>
                    <input id="ppull${i}" class="ppull" aria-label="Cylinder ${i} pull pressure" type="number" step="any" min="0" max="60" value="60"><span class="unit">psig</span><span class="tip tipso-nounderline" tabindex="0" data-tipso="Working pressure used to retract the cylinder (60 psig at most in FRC)">ⓘ</span>
                </div>
                <div class="field">
                    <label>Pull force</label>
                    <input class="fpull" aria-label="Cylinder ${i} pull force" type="number" readonly><span class="unit force-unit">lbs</span><span class="tip tipso-nounderline" tabindex="0" data-tipso="Force while retracting: (bore area − rod area) × pull pressure">ⓘ</span>
                </div>
                <div class="field">
                    <label for="period${i}">Time per cycle</label>
                    <input id="period${i}" class="period" aria-label="Cylinder ${i} time per cycle" type="number" placeholder="once" step="any" min="0" data-above="0"><span class="unit">sec</span><span class="tip tipso-nounderline" tabindex="0" data-tipso="Average time from one extension to the next. Leave it blank if the cylinder moves only once, at its start time.">ⓘ</span>
                </div>
                <div class="field">
                    <label for="start${i}">Starts at</label>
                    <input id="start${i}" class="start" aria-label="Cylinder ${i} start time" type="number" step="any" min="0" max="${MATCH_TIME}" value="0"><span class="unit">sec</span><span class="tip tipso-nounderline" tabindex="0" data-tipso="Time into the match when the cylinder starts cycling">ⓘ</span>
                </div>
                <div class="field">
                    <label for="end${i}">Stops at</label>
                    <input id="end${i}" class="end" aria-label="Cylinder ${i} stop time" type="number" step="any" min="0" value="${MATCH_TIME}"><span class="unit">sec</span><span class="tip tipso-nounderline" tabindex="0" data-tipso="Time into the match when the cylinder stops cycling">ⓘ</span>
                </div>
            </div>`
        );
        const cyl = $("div.cyl:last");

        cyl.find("button.delete").on("click", function(){
            const cyls = cylIds().filter(n => n !== +cyl.attr("id"));
            dropLinkParams(cyl.find("[id]").get().map(el => el.id));  // ADD can reuse the number
            cyl.remove();
            $("input#num-cyls").val(JSON.stringify(cyls)).trigger("change");
        });
        cyl.find("select.units").on("change", function(){
            const text = $(this).children(":selected").text();
            cyl.find("input.dist + span.unit").text(text);
            cyl.find("span.force-unit").text($(this).children(":selected").hasClass("imperial") ? "lbs" : "N");
            cyl.find("input.dist").each((j, el) => {
                if ($(el).val() !== "")
                    $(el).val(+(($(el).val() * $(this).data("unit-factor") / $(this).val()).toFixed(3)));
            });
            $(this).data("unit-factor", $(this).val());
        }).trigger("change");
        cyl.find("input, select").on("change", schedule).on("change", url_query_set);
        cyl.find("[data-tipso]").tipso({width: null, maxWidth: 300, background: "#1d2621", color: "#fff", speed: 200});
    }

    $("button.add").on("click", function(){
        const cyls = cylIds();
        const i = Math.max(...cyls) + 1;
        insert_cyl(i);
        cyls.push(i);
        $("input#num-cyls").val(JSON.stringify(cyls)).trigger("change");
        $(`#bore${i}`).trigger("focus");
    });

    // a link lists the cylinders before their fields, so create them here
    $("input#num-cyls").on("change", function(){
        const ids = cylIds();
        $(this).val(JSON.stringify(ids));
        for (const i of ids)
            if (i !== 0 && $("div.cyl#" + i).length === 0) insert_cyl(i);
        schedule();
    });

    // Links re-append num-cyls after each ADD, so it can come after the fields of earlier cylinders: make the
    // cylinders before the link's values load (master lost those values)
    const params = new URLSearchParams(window.location.search), legacyNoCyls = isLegacyLink && !params.get("num-cyls");
    if (legacyNoCyls) $("input#num-cyls").val("[0]");  // master started with no cylinders
    $("input#num-cyls").val(params.get("num-cyls") || $("input#num-cyls").val()).trigger("change");
    // matches were 150 s on master; written into the link once it is read
    if (isLegacyLink) {
        const ends = $("div.cyl input.end").filter((i, el) => !params.get(el.id)).val(150);
        setTimeout(() => ends.trigger("change"));
    }
    // runs after url_query, so the link gets num-cyls written in and keeps meaning "no cylinders"
    if (legacyNoCyls) setTimeout(() => $("input#num-cyls").trigger("change"));

    $("main input, main select").on("change", schedule);
    new ResizeObserver(() => chart?.resize()).observe($("div.chart-box")[0]);
    schedule();
});

const num = id => +$("#" + id).val();

function update(){
    $("p#no-cyls").toggle(!$("div.cyl").length);
    const pairs = $("div.cyl").get().flatMap(({id}) => [outOfOrder("rod" + id, "bore" + id, true), outOfOrder("start" + id, "end" + id)]);
    if (!inputsOk("#tanks_total, input.fpush, input.fpull", [...pairs, outOfOrder("ptrig", "pcut")])) return;

    const tanks = $("div.tank-grid input.tank_vol").map((i, el) => {
        const n = el.id.slice(4);
        return {vol: num("tvol" + n) * num(`tvol${n}-u`), qty: num("tqty" + n), press: num("tpres" + n)};
    }).get(), volume = equivalentVolume(tanks);
    $("input#tanks_total").val(+((volume / num("tanks_total-u")).toFixed(2)));

    let working = 0;
    const cyls = $("div.cyl").map((i, el) => {
        const cyl = $(el), unit = +cyl.find("select.units").val(), val = cls => +cyl.find("input." + cls).val();
        const c = {bore: val("bore")*unit, rod: val("rod")*unit, stroke: val("stroke")*unit, ppush: val("ppush"), ppull: val("ppull"),
            period: cyl.find("input.period").val() === "" ? Infinity : val("period"), start: val("start"), end: val("end")};
        working = Math.max(working, c.ppush, c.ppull);
        const force = cylinderForces(c), toUnit = cyl.find("select.units option:selected").hasClass("imperial") ? 1 : 4.448;
        cyl.find("input.fpush").val(+(force.push*toUnit).toFixed(1));
        cyl.find("input.fpull").val(+(force.pull*toUnit).toFixed(1));
        return c;
    }).get();

    const p0 = parseFloat($("input#p0").val()), say = p => `${+p.toFixed(1)} psig`;
    const data = simulate({coeffs: JSON.parse($("select#compressor option:selected").attr("data-consts")), p0,
        trigger: num("ptrig"), cutoff: num("pcut"), tanks, cyls});
    let text;
    if (!(volume > 0)) text = "Add an air tank in step 2.";
    else if (!isFinite(p0)) text = "Fill in the starting pressure in step 3.";
    else if (!cyls.length) text = "Add a cylinder in step 1 to see how much air it uses.";
    else if (cyls.every(c => !(airPerCycle(c, P_REF) > 0))) text = "Fill in the bore and stroke of your cylinders in step 1.";
    else {
        const {belowAt, lowest: [tLow, pLow]} = summarize(data, working);
        text = belowAt === null
            ? `<span class="ok">Enough air:</span> the pressure stays above the ${say(working)} working pressure all match. Lowest: <b>${say(pLow)}</b> at ${tLow} s.`
            : `<span class="bad">Not enough air:</span> the pressure drops below the ${say(working)} working pressure at <b>${belowAt} s</b>, so cylinders push weaker from then on. Lowest: <b>${say(pLow)}</b> at ${tLow} s. Add tanks, cycle less often, or lower the working pressure.`;
    }
    $("p#recommendation").html(text);
    drawGraph(data, num("ptrig"), working);
}

function drawGraph(data, trigger, working){
    const line = (y, label, color) => ({label, data: [{x: 0, y}, {x: MATCH_TIME, y}], borderColor: color, borderDash: [5, 5], borderWidth: 2, pointRadius: 0});
    const datasets = [
        {label: "Stored pressure", data: data.map(([x, y]) => ({x, y})), borderColor: "black", borderWidth: 2, pointRadius: 0},
        line(trigger, "Compressor turns on", "magenta"),
        line(working, "Working pressure", "red"),
    ];
    if (chart) {
        chart.data.datasets = datasets;
        chart.update("none");
        return;
    }
    chart = new Chart("graph", {
        type: "line",
        data: {datasets},
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            scales: {
                x: {type: "linear", min: 0, max: MATCH_TIME, title: {display: true, text: "Time (sec)"}},
                y: {beginAtZero: true, title: {display: true, text: "Pressure (psig)"}}
            },
            plugins: {legend: {display: true, labels: {boxHeight: 2}}}
        }
    });
}
