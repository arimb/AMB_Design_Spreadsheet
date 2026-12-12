// Links saved from the old Ratio page (mechanism.html before the refactor) could set the gear ratio indirectly:
// the student typed a speed, current, stall load or stall voltage and the page solved for the ratio.
// legacyRatio replays that page's URL restore, in the same order and with its rounding, so an old link
// lands on exactly the ratio it showed. Returns null when the old page showed no ratio.
const LEGACY_DRIVERS = ["rat", "rot_f", "rot_l", "lin_f", "lin_l", "current", "st_load", "st_volt"];
const LEGACY_BUTTONS = ["max_power", "max_eff", "stall"];

function legacyRatio(params, motors) {
    const names = Object.keys(motors);
    // the old page's defaults
    const f = { motor: names[0], mot_num: "1", volt: "12", gbx_eff: "90", radius: "1", "radius-u": "0.0254",
        load: "50", "load-u": "4.448", "mot_ts-u": "1", "rot_f-u": "6.283", "rot_l-u": "6.283",
        "lin_f-u": "0.3048", "lin_l-u": "0.3048", "st_load-u": "4.448" };
    LEGACY_DRIVERS.forEach(k => { f[k] = ""; });
    const loadMotor = () => {
        const m = motors[f.motor];
        if (m) [f.mot_wf, f.mot_ts, f.mot_if, f.mot_is, f["mot_ts-u"]] = [m[0], m[1], m[2], m[3], 1].map(String);
    };
    loadMotor();

    let mode = "rat", result = null;
    const n = s => Number(s);  // the old page multiplied .val() strings directly

    // the old update_vals(): solve for the ratio from the driving field, then rewrite every field rounded to 2 places
    function update() {
        const volt = n(f.volt), count = parseInt(f.mot_num);
        const wf = n(f.mot_wf) * (Math.PI / 30) * (volt / 12);
        const Ts = n(f.mot_ts) * n(f["mot_ts-u"]) * (volt / 12) * (n(f.gbx_eff) / 100) * count;
        const If = n(f.mot_if) * (volt / 12) * count, Is = n(f.mot_is) * (volt / 12) * count;
        const radius = n(f.radius) * n(f["radius-u"]), load = n(f.load) * n(f["load-u"]);
        let ratio, s;
        switch (mode) {
            case "rat":
                if (f.rat === "") { result = null; return; }
                ratio = parseFloat(f.rat); break;
            case "rot_f": ratio = wf / (n(f.rot_f) * n(f["rot_f-u"])); break;
            case "rot_l":
                s = n(f.rot_l) * n(f["rot_l-u"]);
                ratio = s === 0 ? NaN : wf / (2 * s) * (1 + Math.sqrt(1 - 4 * (radius * load / Ts) * (s / wf))); break;
            case "lin_f": ratio = wf / (n(f.lin_f) * n(f["lin_f-u"])) * radius; break;
            case "lin_l":
                s = n(f.lin_l) * n(f["lin_l-u"]);
                ratio = s === 0 ? NaN : wf / (2 * s / radius) * (1 + Math.sqrt(1 - 4 * (radius * load / Ts) * (s / radius / wf))); break;
            case "current": ratio = radius * load / (Ts / (Is - If)) / (count * f.current - If); break;
            case "st_load": ratio = radius * n(f.st_load) * n(f["st_load-u"]) / Ts; break;
            case "st_volt": ratio = radius * load / (Ts * n(f.st_volt) / volt); break;
            case "max_power": ratio = 2 * load * radius / Ts; break;
            case "max_eff": ratio = radius * load / Ts * (1 + Math.sqrt(Is / If)); break;
            case "stall": ratio = radius * load / Ts; break;
        }
        if (isNaN(ratio)) {
            LEGACY_DRIVERS.forEach(k => { if (k !== mode) f[k] = ""; });
            result = null;
            return;
        }
        const r2 = x => String(+(x.toFixed(2)));
        const free = wf / ratio, loaded = wf / ratio * (1 - (load * radius) / (Ts * ratio));
        Object.assign(f, { rat: r2(ratio), rot_f: r2(free / n(f["rot_f-u"])), lin_f: r2(free * radius / n(f["lin_f-u"])),
            st_load: r2(Ts * ratio / radius / n(f["st_load-u"])), rot_l: r2(loaded / n(f["rot_l-u"])),
            lin_l: r2(loaded * radius / n(f["lin_l-u"])), current: r2(((Is - If) / Ts * radius * load / ratio + If) / count),
            st_volt: r2(radius * load / ratio / Ts * volt) });
        result = ratio;
    }

    // typing into a driving field: it becomes the driver; blank or non-positive clears the rest
    function driverChange(key) {
        mode = key;
        if (f[key] === "" || n(f[key]) <= 0) { LEGACY_DRIVERS.forEach(k => { if (k !== key) f[k] = ""; }); result = null; }
        else update();
    }
    const ENV = ["mot_wf", "mot_ts", "mot_if", "mot_is", "mot_num", "volt", "gbx_eff", "radius", "load"];
    const full = {};  // update_units' unrounded values
    // the old update_units(): restoring a unit re-sets its number (rounded to 3 places) and fires that number's change
    function unitRestore(key) {
        const base = key.slice(0, -2);
        if (f[base] === "" || f[base] === undefined) return;
        let v = parseFloat(f[base]);
        if (full[base] && +(+full[base]).toFixed(3) === v) v = full[base];
        f[base] = String(+(v.toFixed(3)));
        full[base] = v;
        if (LEGACY_DRIVERS.includes(base)) driverChange(base);
        else if (ENV.includes(base)) update();
    }

    update();  // page load, before the link is read
    for (const [key, val] of params.entries()) {
        if (!key || !val) continue;  // the old page skipped blank values
        if (LEGACY_DRIVERS.includes(key)) {
            f[key] = val;
            driverChange(key);
        } else if (key.endsWith("-c")) {
            const id = key.slice(0, -2);
            if (val === "^" && (LEGACY_DRIVERS.includes(id) || LEGACY_BUTTONS.includes(id))) mode = id;  // only restyles; no recalculation
        } else if (key === "motor") {
            f.motor = val;
            if (val !== "Custom") loadMotor();
            update(); update();  // its own handler, then the shared select handler
        } else if (key.endsWith("-u") && key in f) {
            f[key] = val;
            unitRestore(key);
            update();  // the shared select handler
            if (key === "mot_ts-u" || key === "radius-u" || key === "load-u") update();  // plus its own handler
        } else if (ENV.includes(key)) {
            f[key] = val;
            update();
        }
    }
    return result;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { legacyRatio };
}
