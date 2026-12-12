let wf, Ts, If, Is, radius, load, motors;

$(function(){
    let ready = false;

    function refreshIfReady() {
        if (!ready) {
            return;
        }
        graph_lims();
        update_vals();
    }

    // Copy to startup calculator
    $("button.copy").on("click", function(){
        var mass = $("#load").val() * ({ 1: 0.10197}[$("#load-u").val()] ?? 1);
        var mass_u = {4.448: 0.4535}[$("#load-u").val()] ?? 1;
        window.open("startup.html?" + 
            "&motor=" + $("#motor").val() +
            "&mot_num=" + $("#mot_num").val() +
            "&volt=" + $("#volt").val() +
            "&radius=" + $("#radius").val() +
            "&radius-u=" + $("#radius-u").val() +
            "&load=" + $("#load").val() +
            "&load-u=" + $("#load-u").val() +
            "&mass=" + mass +
            "&mass-u=" + mass_u +
            "&gbx_eff=" + $("#gbx_eff").val() +
            "&sim-ratio=" + $("#rat").val()
            , "_blank");
    });

    // Set motor properties
    $("select#motor").on("change", () => {
        if($("select#motor").val() === "Custom"){
            $(".motor-prop").prop("disabled", false);
        }else{
            $("input#mot_wf").val(motors[$("select#motor").val()][0]);
            $("input#mot_ts").val(motors[$("select#motor").val()][1]);
            $("select#mot_ts-u").val($("select#mot_ts-u").children()[0].value);
            $("input#mot_if").val(motors[$("select#motor").val()][2]);
            $("input#mot_is").val(motors[$("select#motor").val()][3]);
            $(".motor-prop").prop("disabled", true);
        }
        $("input#mot_num").trigger("change");
    });

    // Update motor properties
    $(".motor-prop, input#mot_num, input#volt, input#gbx_eff").on("change", () => {
        wf = toNumber($("input#mot_wf").val()) * (Math.PI/30) * (toNumber($("input#volt").val())/12);
        Ts = toNumber($("input#mot_ts").val()) * toNumber($("select#mot_ts-u").val()) * (toNumber($("input#volt").val())/12) * (toNumber($("input#gbx_eff").val())/100) * toNumber($("input#mot_num").val());
        If = toNumber($("input#mot_if").val()) * (toNumber($("input#volt").val())/12) * toNumber($("input#mot_num").val());
        Is = toNumber($("input#mot_is").val()) * (toNumber($("input#volt").val())/12) * toNumber($("input#mot_num").val());

        refreshIfReady();
    });

    // Load motor properties
    loadJson("ref/motors.json").then(data => {
        motors = data;
        const motor_names = Object.keys(motors);
        for (let i = motor_names.length-1; i >= 0; i--) {
            $("select#motor").prepend("<option>" + motor_names[i] + "</option>");
        }
        $("select#motor").val(motor_names[0]).trigger("change");
        ready = true;
        refreshIfReady();
    }).catch(error => {
        console.error(error);
    });

    // Update radius
    $("input#radius, select#radius-u").on("change", () => {
        radius = toNumber($("input#radius").val()) * toNumber($("select#radius-u").val());
        refreshIfReady();
    });
    $("input#radius").trigger("change");

    // Update load
    $("input#load, select#load-u").on("change", () => {
        load = toNumber($("input#load").val()) * toNumber($("select#load-u").val());
        refreshIfReady();
    });
    $("input#load").trigger("change");

    // Ratio tester
    $("div#ratio-tester input").on("change", () => {
        let ratio = 1;
        $("input.gearB").each((i,el) => { ratio *= toNumber($(el).val(), 1); });
        $("input.gearA").each((i,el) => { ratio /= toNumber($(el).val(), 1); });
        $("input#total-ratio").val(formatValue(ratio, 2));
    });
    $("input#total-ratio").on("click", () => {
        if ($("input#total-ratio").val() !== "")
            $("input#rat").val($("input#total-ratio").val()).trigger("change");
    });

    // Calculate outputs from ratio
    function calculate_vals(ratio){
        return MechanismMath.calculateMechanismValues({
            wf,
            Ts,
            If,
            Is,
            radius,
            load,
            motorCount: toNumber($("input#mot_num").val()),
            voltage: toNumber($("input#volt").val()),
            rotFUnit: toNumber($("select#rot_f-u").val()),
            linFUnit: toNumber($("select#lin_f-u").val()),
            stLoadUnit: toNumber($("select#st_load-u").val()),
            rotLUnit: toNumber($("select#rot_l-u").val()),
            linLUnit: toNumber($("select#lin_l-u").val())
        }, ratio);
    }

    // Update ratio based on driving output
    function update_vals(){
        let ratio;
        switch( $("input[type=radio][name=driving]:checked").attr("id") ) {
            case "rat-c":
                if ($("input#rat").val() === "") {
                    draw_graph(0);
                    return;
                }
                ratio = parseFloat($("input#rat").val());
                break;
            case "rot_f-c":
                let rot_speed_free = toNumber($("input#rot_f").val()) * toNumber($("select#rot_f-u").val());
                ratio = wf / rot_speed_free;
                break;
            case "rot_l-c":
                let rot_speed_loaded = toNumber($("input#rot_l").val()) * toNumber($("select#rot_l-u").val());
                if (rot_speed_loaded === 0) {
                    ratio = NaN;
                    break;
                }
                ratio = wf/(2*rot_speed_loaded) * (1 + Math.sqrt(1 - 4*(radius*load/Ts)*(rot_speed_loaded/wf)));
                break;
            case "lin_f-c":
                let lin_speed_free = toNumber($("input#lin_f").val()) * toNumber($("select#lin_f-u").val());
                ratio = wf / lin_speed_free * radius;
                break;
            case "lin_l-c":
                let lin_speed_loaded = toNumber($("input#lin_l").val()) * toNumber($("select#lin_l-u").val());
                if (lin_speed_loaded === 0) {
                    ratio = NaN;
                    break;
                }
                ratio = wf/(2*lin_speed_loaded/radius) * (1 + Math.sqrt(1 - 4*(radius*load/Ts)*(lin_speed_loaded/radius/wf)));
                break;
            case "current-c":
                let current = toNumber($("input#current").val());
                ratio = radius*load / (Ts/(Is-If)) / (toNumber($("input#mot_num").val()) * current - If);
                break;
            case "st_load-c":
                let stall_load = toNumber($("input#st_load").val()) * toNumber($("select#st_load-u").val());
                ratio = radius*stall_load/Ts;
                break;
            case "st_volt-c":
                let stall_volt = toNumber($("input#st_volt").val());
                ratio = radius*load/(Ts * stall_volt / $("input#volt").val() );
                break;
            case "max_power-c":
                ratio = 2*load*radius/Ts;
                break;
            case "max_eff-c":
                ratio = radius*load / Ts * (1 + Math.sqrt(Is/If));
                break;
            case "stall-c":
                ratio = radius*load / Ts;
                break;
        }
        
        if (!isNaN(ratio)) {
            let vals = calculate_vals(ratio);
            $("input#rat").val(formatValue(ratio, 2));
            $("input#rot_f").val(formatValue(vals[0], 2));
            $("input#lin_f").val(formatValue(vals[1], 2));
            $("input#st_load").val(formatValue(vals[2], 2));
            $("input#rot_l").val(formatValue(vals[3], 2));
            $("input#lin_l").val(formatValue(vals[4], 2));
            $("input#current").val(formatValue(vals[5], 2));
            $("input#st_volt").val(formatValue(vals[6], 2));
            $("input#eff").val(formatValue(vals[7]*100, 1));
            draw_graph(formatValue(ratio, 2));
        } else {
            let id = $("input[type=radio][name=driving]:checked").attr("id").split("-")[0];
            $("input#" + id).css('background-color', "#bd2d2d");
            $("div.inputs input:not(#" + id + ")").val("");
            draw_graph(0);
        }
        
    }
    $("div.field select").on("change", update_vals);

    $("div.inputs input[type=number]").on("change", function(){
        $(this).siblings("input[type=radio]").prop("checked", true).trigger("change");
        if ($(this).val() === "") {
            $("div.inputs input").not(this).val("");
            draw_graph(0);
            return
        }
        if ($(this).val() <= 0) {
            $(this).css('background-color', "#bd2d2d");
            $("div.inputs input").not(this).val("");
            draw_graph(0);
            return;
        }
        update_vals();
    });

    $("input[type=radio]").on("change", function(){
        $("button.max").css("background-color", "var(--med-light)");
        $("div.inputs input[type=number]").css("background-color", "white");
        $("input[type=radio]:checked").siblings("input[type=number]").css("background-color", "var(--selected)");
    })

    $("button.max").on("click", function(){
        $("button.max").css("background-color", "var(--med-light)");
        $(this).find("input").prop("checked", true).trigger("change");
        $(this).css("background-color", "var(--selected)");
        update_vals();
    });
    $("button.max").on("mouseenter", function(){
        if (!$(this).children("input").prop("checked"))
            $(this).css("background-color", "var(--dark)");
    }).on("mouseleave", function(){
        if (!$(this).children("input").prop("checked"))
            $(this).css("background-color", "var(--med-light)");
    });

    // Update graph limits
    function graph_lims(){
        const limits = MechanismMath.calculateMechanismGraphLimits({
            load,
            radius,
            Ts,
            Is,
            If
        });
        $("input#gr-min").val(formatValue(limits.min, 2));
        $("input#gr-max").val(formatValue(limits.max, 2));
    }

    // Draw graph
    function draw_graph(ratio){
        $("canvas#graph").remove();
        $("div.graph").prepend('<canvas id="graph"></canvas>');
        
        let ratios = [];
        let data = [];
        const min = parseFloat($("input#gr-min").val());
        const max = parseFloat($("input#gr-max").val());
        for (let r = min; r < max+1e-3; r*=Math.pow(max/min, 1/30)) {
            ratios.push(r);
            data.push(calculate_vals(r));
        }
        new Chart("graph", {
            type: "line",
            data: {
                labels: ratios,
                datasets: [{
                    data: data.map(function(value,_) { return value[0]*$("select#rot_f-u").val()/6.283; }),
                    label: "Free Rot. Speed",
                    borderColor: "red",
                    fill: false,
                    pointRadius: 0
                },{
                    data: data.map(function(value,_) { return value[3]*$("select#rot_l-u").val()/6.283; }),
                    label: "Loaded Rot. Speed",
                    borderColor: "magenta",
                    fill: false,
                    pointRadius: 0
                },{
                    data: data.map(function(value,_) { return value[5]; }),
                    label: "Current",
                    borderColor: "orange",
                    fill: false,
                    pointRadius: 0,
                    yAxisID: "y3"
                },{
                    data: data.map(function(value,_) { return value[6]; }),
                    label: "Stall Voltage",
                    borderColor: "green",
                    fill: false,
                    yAxisID: "y2",
                    pointRadius: 0
                },{
                    data: data.map(function(value,_) { return 100*value[7]; }),
                    label: "Efficiency",
                    borderColor: "blue",
                    fill: false,
                    pointRadius: 0,
                    yAxisID: "y3"
                },
                {
                    data: [{x: (ratio ? ratio : 0), y: 0}, {x: (ratio ? ratio : 0), y: (ratio ? 1 : 0)}],
                    borderColor: "red",
                    borderDash: [5, 5],
                    fill: false,
                    pointRadius: 0,
                    yAxisID: "hidden",
                    hiddenLegend: true
                }]
            },
            options: {
                responsive: true,
                animation: {
                    duration: 0
                },
                scales: {
                    x: {
                        display: true,
                        type: "logarithmic",
                        title: {
                            display: true,
                            text: "Gear Ratio (X:1)",
                            padding: {
                                top: 0
                            }
                        },
                        min: min,
                        max: max
                    },
                    y: {
                        display: true,
                        position: "left",
                        title: {
                            display: true,
                            text: "Speed (rev/s)"
                        }
                    },
                    y3: {
                        display: true,
                        position: "right",
                        title: {
                            display: true,
                            text: "Current (A), Efficiency (%)"
                        }
                    },
                    y2: {
                        display: true,
                        position: "right",
                        title: {
                            display: true,
                            text: "Voltage (V)"
                        }
                    },
                    hidden: {
                        display: false,
                        position: "right"
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        position: "top",
                        labels: {
                            filter: function(legend_item, _) {
                                return legend_item["lineDash"].length === 0;
                            },
                            font: {
                                size: 11
                            },
                            color: "black"
                        }
                    }
                }
            }
        })
    }
    setTimeout(() => { draw_graph(); }, 100);
    $("div.graph-limits input").on("change", draw_graph);
});