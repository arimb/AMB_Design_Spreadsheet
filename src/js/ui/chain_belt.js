var dist_decimals = 2;
var units = {
    "imperial": ["in",25.4,"lbs",1,"lbs/ft",1],
    "metric": ["mm",1,"N",0.224809,"kg/m",0.671969]
};

var dimensions, pitch, diam1, diam2;

$(function(){

    // Load belt/chain types
    const request = new XMLHttpRequest();
    request.onload = function() {
        dimensions = JSON.parse(this.responseText);
        const types = Object.keys(dimensions);
        for (let i = types.length-1; i >= 0; i--) {
            $("select#type").prepend("<option>" + types[i] + "</option>");
        }
        $("select#type").val(types[0]).trigger("change");
    };
    request.open("GET", "../ref/chain-belt.json", false);
    request.send();

    // Update belt/chain type
    $("select#type").on("change", () => {
        if($("select#type").val() === "Custom"){
            $("input#p").prop("readOnly", false);
            $("#dimensions input").val("");  // #dimensions is a <details> since the refactor
            $(".belt").hide();
            $(".chain").show();
        }else{
            const tmp = units[$("select#p-u option:selected").prop("class")];
            pitch = dimensions[$("select#type").val()][0] / tmp[1];
            $("input#p").val(+(pitch.toFixed(dist_decimals)));
            $("input#width").val(+((dimensions[$("select#type").val()][1] / tmp[1]).toFixed(dist_decimals)));
            $("input#thickness").val(+((dimensions[$("select#type").val()][2] / tmp[1]).toFixed(dist_decimals)));
            $("input#adder").val(+((dimensions[$("select#type").val()][3] / tmp[1]).toFixed(dist_decimals)));
            $("input#weight").val(+((dimensions[$("select#type").val()][4] / tmp[5]).toFixed(3)));
            $("input#load_rating").val(+((dimensions[$("select#type").val()][6] / tmp[3]).toFixed(0)));
            $("input#p").prop("readOnly", true);
            if (dimensions[$("select#type").val()][5] === "b") {
                $(".belt").show();
                $(".chain").hide();
            } else {
                $(".belt").hide();
                $(".chain").show();
            }
        }
        $("input#t1, input#t2").trigger("change");
    });
    // master left the pitch diameters at the old pitch until a tooth count changed
    $("input#p").on("change", () => { pitch = +$("input#p").val(); $("input#t1, input#t2").trigger("change"); });

    // Update pitch diameters
    function updateDiameters(){
        diam1 = $("input#t1").val() * pitch / Math.PI;
        $("input#diam1").val(+(diam1.toFixed(dist_decimals)));
        diam2 = $("input#t2").val() * pitch / Math.PI;
        $("input#diam2").val(+(diam2.toFixed(dist_decimals)));
    }
    $("input#t1, input#t2").on("change", updateDiameters);

    // Switch units
    $("select#p-u").off("change", update_units).on("change", function(){
        const tmp = units[$("select#p-u option:selected").prop("class")];
        dist_decimals = tmp[0]==="in" ? 3 : 2;
        $("span.dist_unit").html(tmp[0]);
        $("span.force_unit").html(tmp[2]);
        $("span.weight_unit").html(tmp[4])
        // Custom pitch: the shared update_units blanked it (options are "in"/"mm", not factors).
        // A link load sets unit-factor to the new unit first (url_query), so its stored pitch is not converted again.
        const changed = $(this).data("unit-factor") !== this.value;
        if (changed && $("select#type").val() === "Custom" && $("input#p").val() !== "")
            $("input#p").val(+((pitch * 25.4**(tmp[0]==="in"?-1:1)).toFixed(dist_decimals))).trigger("change");
        $(this).data("unit-factor", this.value);
        $("select#type").trigger("change");
        // Links saved before 2.0 hold the C-C typed before the unit switch, listed before the unit: convert those on loading.
        if ((changed || linkLoading) && $("input#approx").val()!=="") {
            $("input#approx").val(+(($("input#approx").val() * 25.4**(tmp[0]==="in"?-1:1)).toFixed(dist_decimals)));
            saveFields("#approx");
        }
    });
    $("select#p-u").trigger("change");
    
    // Switch forward/backward calculation
    $("input[type=radio][name=driving]").on("change", function(){
        $("div.geometry div.field:not(.driving)").hide();
        switch( $("input[type=radio][name=driving]:checked").attr("id") ){
            case "by_l":
                $("#links-field").appendTo("#step-size div.geometry");
                $("div.bylinks-in, div.bylinks-out").show();
                $("div.bylinks-in input").prop("readOnly", false);
                $("div.bylinks-out input").prop("readOnly", true);
                if (!linkLoading) saveFields("#links");  // was a result until now
                break;
            case "by_d":
                $("#links-field").prependTo("#results");  // the number of links is a result here
                $("div.bydist-in, div.bydist-out").show();
                $("div.bydist-in input").prop("readOnly", false);
                $("div.bydist-out input").prop("readOnly", true);
                $("input#approx").val($("input#dist").val());
                if (!linkLoading) saveFields("#approx");
                break;
        }
    });

    // Run calculation
    $("input, select").on("change", function(){
        if (!inputsOk("#diam1, #diam2, #links[readonly], #dist, #chain_length, #clearance")) return;
        updateDiameters();  // blank after a bad value
        // beltLinks/beltCC from reduction_swap_math.js; master's secant loop froze on equal sprockets with too few links
        // and showed a C-C for loops too short to reach around both
        const t1 = +$("input#t1").val(), t2 = +$("input#t2").val();
        let target;
        if ($("input#by_l").prop("checked")) {
            target = parseInt($("input#links").val());
        } else {
            const approx = parseFloat($("input#approx").val());
            const mod = parseInt($("input#mod").val()==="" ? 1 : $("input#mod").val());
            const round = { Nearest: Math.round, Up: Math.ceil, Down: Math.floor }[$("select#round").val()];
            target = approx > 0 ? round(beltLinks(+pitch, t1, t2, approx) / mod) * mod : NaN;
            $("input#links").val(target);
        }
        const D = beltCC(+pitch, t1, t2, target);
        const clearance = D - (diam1+diam2)/2;
        $("input#dist").val(+(D.toFixed(dist_decimals)));
        $("input#chain_length").val(+((target * pitch).toFixed(dist_decimals)));
        $("input#clearance").val(+(clearance.toFixed(dist_decimals)));
        const part = $("select#type").val() !== "Custom" && dimensions[$("select#type").val()][5] === "b" ? ["belt", "pulleys"] : ["chain", "sprockets"];
        $("#too-short").toggle(pitch > 0 && target > 0 && t1 > 0 && t2 > 0 && !(clearance >= 0))
            .text(`The ${part[0]} isn't long enough: the ${part[1]} overlap. Use a longer ${part[0]}.`);
        $("#may-hit").toggle(clearance >= 0 && clearance < 2*pitch)
            .text(`The ${part[1]} are less than 2 pitches apart, so their teeth may hit. Check the geometry in CAD.`);
        $("#odd-links").toggle(part[0] === "chain" && D > 0 && target % 2 === 1);
    });

});