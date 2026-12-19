var gears;
var min_ratio, max_ratio;

$(function(){
    
    $("div.sources input").on("change", function(){
        gears = {};
        $("div.gear-list span").remove();
        $("div.sources input:checked").each((i,el) => {
            let request = new XMLHttpRequest();
            request.onload = function(){
                let data = JSON.parse(this.responseText);
                const shaft_types = Object.keys(data);
                for (let i = shaft_types.length-1; i >= 0; i--) {
                    if ($("select.gear-type option").map((i,el) => el.text).get().indexOf(shaft_types[i]) === -1)
                        $("select.gear-type").prepend("<option value='" + data[shaft_types[i]]["diam"] + "'>" + shaft_types[i] + "</option>");
                }
                $("select.gear-type>:first-child").attr('selected', 'selected');

                var prev_keys = Object.keys(gears);
                $("div.gear-list span").remove();
                Object.keys(data).forEach(geartype => {
                    let geartype_name = geartype.replaceAll(/\s|"|\//g, '');
                    if ($("div.gear-list").map((i,el) => el.id).get().indexOf(geartype_name) === -1) {
                        $("div.stock").append(
                            `<div class="gear-list" id="${geartype_name}">
                                <h4>${geartype}</h4>
                            </div>`
                        );
                    }
                    if (prev_keys.indexOf(geartype) === -1)
                        gears[geartype] = [];
                    
                    data[geartype]["gears"].forEach(gear => {
                        if (gears[geartype].map(x=>x.toString()).indexOf(gear.toString()) === -1)
                            gears[geartype].push(gear);
                    });
                    gears[geartype].sort((a, b) => a[0] - b[0] || a.last() - b.last());
                    gears[geartype].forEach(gear => {
                        if (gear.length === 1)
                            $("div.gear-list#" + geartype_name).append(`<span>${gear[0]}</span>`);
                        else
                            $("div.gear-list#" + geartype_name).append(`<span>${gear[0]} (${gear[1]})</span>`);
                    });
                });
            };
            request.open("GET", `../ref/gears-${el.id}.json`, false);
            request.send();
        });
        
        update_gearbox();
    });
    $("input#vex").trigger("change");

    $("input[type=radio][name=num_stages]").on("change", function(){
        switch ($("input[type=radio][name=num_stages]:checked").prop("id")) {
            case "1st":
                $(".1stage").show();    
                $(".2stage").hide();
                break;
            case "2st":
                $(".1stage").hide();
                $(".2stage").show();
                break;
        }
        show_custom_clearance();
    });
    $("input[type=radio][name=num_stages]").trigger("change");

    $("select#type2").on("change", function(){
        $("select#type3").val($("select#type2").val());
    })

    $("select#type3").on("change", function(){
        $("select#type2").val($("select#type3").val());
    })

    // the custom diameter row only shows for a Custom clearance in a two-stage gearbox
    function show_custom_clearance(){
        const two_stage = $("input#2st").prop("checked");
        ["1", "4"].forEach(n => $("input#clr" + n + "cstm").parent().toggle(two_stage && $("select#clr" + n).val() === "Custom"));
    }
    $("select#clr1, select#clr4").on("change", show_custom_clearance);

    //Calculate Gearbox Options
    function calc_gearbox(){
        if (Object.keys(gears).length === 0)
            return [];
        
        var gearboxes = [];
        var two_stage = ($("input[type=radio][name=num_stages]:checked").prop("id") === "2st");
        // tolerance so float error (21/9*27/21 = 3.0000000000000004) does not drop exact ratios
        min_ratio = $("input#ratio").val()*(1-$("input#rat_dev").val()/100) - 1e-9;
        max_ratio = $("input#ratio").val()*(1+$("input#rat_dev").val()/100) + 1e-9;

        var gear1options = gears[$("select#type1 option:selected").text()];//["gears"];
        gear1options = gear1options.filter(function(gear){
            if ($("input#min1").val() && gear[0] < $("input#min1").val()) return false;
            if ($("input#max1").val() && gear[0] > $("input#max1").val()) return false;
            if ($("input#min1d").val() && gear.last()/20+0.1 < $("input#min1d").val()/$("select#min1d-u").val()) return false;
            if ($("input#max1d").val() && gear.last()/20+0.1 > $("input#max1d").val()/$("select#max1d-u").val()) return false;
            return true;
        });
        var gear4options = gears[$("select#type4 option:selected").text()];//["gears"];
        gear4options = gear4options.filter(function(gear){
            if ($("input#min4").val() && gear[0] < $("input#min4").val()) return false;
            if ($("input#max4").val() && gear[0] > $("input#max4").val()) return false;
            if ($("input#min4d").val() && gear.last()/20+0.1 < $("input#min4d").val()/$("select#min4d-u").val()) return false;
            if ($("input#max4d").val() && gear.last()/20+0.1 > $("input#max4d").val()/$("select#max4d-u").val()) return false;
            return true;
        });
        if (two_stage){
            var gear2options = gears[$("select#type2 option:selected").text()];//["gears"];
            gear2options = gear2options.filter(function(gear){
                if ($("input#min2").val() && gear[0] < $("input#min2").val()) return false;
                if ($("input#max2").val() && gear[0] > $("input#max2").val()) return false;
                if ($("input#min2d").val() && gear.last()/20+0.1 < $("input#min2d").val()/$("select#min2d-u").val()) return false;
                if ($("input#max2d").val() && gear.last()/20+0.1 > $("input#max2d").val()/$("select#max2d-u").val()) return false;
                return true;
            });
            var gear3options = gears[$("select#type3 option:selected").text()];//["gears"];
            gear3options = gear3options.filter(function(gear){
                if ($("input#min3").val() && gear[0] < $("input#min3").val()) return false;
                if ($("input#max3").val() && gear[0] > $("input#max3").val()) return false;
                if ($("input#min3d").val() && gear.last()/20+0.1 < $("input#min3d").val()/$("select#min3d-u").val()) return false;
                if ($("input#max3d").val() && gear.last()/20+0.1 > $("input#max3d").val()/$("select#max3d-u").val()) return false;
                return true;
            });
        }
        
        var ratio;
        gear1options.forEach(gear1 => {
            gear4options.forEach(gear4 => {
                if (two_stage){
                    gear2options.forEach(gear2 => {
                        gear3options.forEach(gear3 => {
                            ratio = gear2[0]/gear1[0] * gear4[0]/gear3[0];
                            if (ratio < min_ratio || ratio > max_ratio) return;
                            if ($("input#min12").val() && (gear1.last()+gear2.last())/40 < $("input#min12").val()/$("select#min12-u").val()) return;
                            if ($("input#max12").val() && (gear1.last()+gear2.last())/40 > $("input#max12").val()/$("select#max12-u").val()) return;
                            if ($("input#min34").val() && (gear3.last()+gear4.last())/40 < $("input#min34").val()/$("select#min34-u").val()) return;
                            if ($("input#max34").val() && (gear3.last()+gear4.last())/40 > $("input#max34").val()/$("select#max34-u").val()) return;
                            // gap from the axle center to the passing gear's edge must exceed the axle (or custom) radius
                            if ($("select#clr1").val() !== "None" && (gear1.last()+gear2.last()-(gear3.last()+2))/40 < ($("select#clr1").val() === "Custom" ?
                                $("input#clr1cstm").val()/$("select#clr1cstm-u").val() : $("select#type1").val())/2) return;
                            if ($("select#clr4").val() !== "None" && (gear3.last()+gear4.last()-(gear2.last()+2))/40 < ($("select#clr4").val() === "Custom" ?
                                $("input#clr4cstm").val()/$("select#clr4cstm-u").val() : $("select#type4").val())/2) return;
                            gearboxes.push([gear1, gear2, gear3, gear4, ratio]);
                        });
                    });
                } else {
                    ratio = gear4[0]/gear1[0];
                    if (ratio < min_ratio || ratio > max_ratio) return;
                    if ($("input#min14").val() && (gear1.last()+gear4.last())/40 < $("input#min14").val()/$("select#min14-u").val()) return;
                    if ($("input#max14").val() && (gear1.last()+gear4.last())/40 > $("input#max14").val()/$("select#max14-u").val()) return;
                    gearboxes.push([gear1, gear4, ratio]);
                } 
            });
        });
        gearboxes.sort(function(a,b){return Math.abs(a.last()/$("input#ratio").val()-1) - Math.abs(b.last()/$("input#ratio").val()-1) || (gearboxSize(a) - gearboxSize(b));});
        return gearboxes;
    }

    // results are grouped by ratio: one row per ratio (its smallest gearbox), the others open on demand
    const GROUPS_PER_PAGE = 10, OTHERS_SHOWN = 50;
    var groups = [], shown = 0;

    function update_gearbox(){
        var gearboxes = calc_gearbox();
        const by_ratio = new Map();  // gearboxes come sorted (closest ratio, then smallest), so each group's first is its smallest
        gearboxes.forEach(gearbox => {
            const key = gearbox.last().toFixed(6);
            if (!by_ratio.has(key)) by_ratio.set(key, []);
            by_ratio.get(key).push(gearbox);
        });
        groups = [...by_ratio.values()];
        shown = 0;

        $("table.gearbox-options tbody").empty();
        $("div.warnings span").hide();
        $("table.gearbox-options, p#gearbox-count").toggle(groups.length > 0);
        if (groups.length > 0) {
            $("p#gearbox-count").text(`${gearboxes.length} gearbox${gearboxes.length === 1 ? "" : "es"} at ${groups.length} ratio${groups.length === 1 ? "" : "s"}, closest first. Each row shows the smallest gearbox for that ratio.`);
            show_more_groups();
        } else {
            $("button#more-ratios").hide();
            if (!$("input#ratio").val())
                $("span#no_ratio").show();
            if (Object.keys(gears).length === 0)
                $("span#no_sources").show();
            else if ($("input#ratio").val())
                $("span#no_gearboxes").show();
        }
    }

    function show_more_groups(){
        const target = $("input#ratio").val();
        groups.slice(shown, shown + GROUPS_PER_PAGE).forEach((group, i) => {
            const ratio = group[0].last(), off = (ratio/target - 1)*100;
            $("table.gearbox-options tbody").append(
                `<tr class="group" data-group="${shown + i}">
                    <td>${+(ratio.toFixed(3))} : 1</td>
                    <td>${Math.abs(off) < 0.005 ? "exact" : (off > 0 ? "+" : "&minus;") + Math.abs(off).toFixed(2) + "%"}</td>
                    ${gearboxCells(group[0])}
                    <td>${group.length > 1 ? `<button class="others">+${group.length - 1}</button>` : ""}</td>
                </tr>`
            );
        });
        shown = Math.min(shown + GROUPS_PER_PAGE, groups.length);
        $("button#more-ratios").toggle(shown < groups.length).text(`Show more ratios (${groups.length - shown} left)`);
    }

    $("button#more-ratios").on("click", show_more_groups);

    $("table.gearbox-options").on("click", "button.others", function(){
        const row = $(this).closest("tr"), group = groups[row.data("group")];
        if (row.hasClass("open")) {
            row.removeClass("open").nextUntil("tr.group").remove();
            $(this).text("+" + (group.length - 1));
            return;
        }
        const cols = row.children().length;
        let rows = group.slice(1, 1 + OTHERS_SHOWN).map(gearbox => `<tr class="other"><td colspan="2"></td>${gearboxCells(gearbox)}<td></td></tr>`);
        if (group.length - 1 > OTHERS_SHOWN)
            rows.push(`<tr class="other"><td colspan="${cols}">and ${group.length - 1 - OTHERS_SHOWN} more: narrow the teeth or diameter limits to see them</td></tr>`);
        row.addClass("open").after(rows.join(""));
        $(this).text("hide");
    });
    
    setTimeout(() => {
        $("input:not([type=checkbox]), select").on("change", update_gearbox);
        update_gearbox();
    }, 100);
    



});

if (!Array.prototype.last){
    Array.prototype.last = function(){
        return this[this.length - 1];
    };
};

function formatGear(gear){
    if (gear.length === 1)
        return gear[0];
    else
        return gear[0] + "(" + gear[1] + ")";
}

function gearboxCells(gearbox){
    if (gearbox.length === 5)
        return `<td>${formatGear(gearbox[0])} : ${formatGear(gearbox[1])}</td><td>${formatGear(gearbox[2])} : ${formatGear(gearbox[3])}</td>`;
    return `<td>${formatGear(gearbox[0])} : ${formatGear(gearbox[1])}</td>`;
}

function gearboxSize(gearbox){
    if (gearbox.length === 5){
        return gearbox[0].last()**2 + gearbox[1].last()**2 + gearbox[2].last()**2 + gearbox[3].last()**2;
    } else {
        return gearbox[0].last()**2 + gearbox[1].last()**2;
    }
    
}