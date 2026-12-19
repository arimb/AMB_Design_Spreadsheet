// Saved-link compatibility check: loads the same link into the pre-refactor pages and the current pages and
// compares every field both have. Run in the browser console of a page served from a folder holding
//   old/  a checkout of the last released commit (git worktree add <dir>/old master)
//   new/  this working tree (a junction or symlink)
// e.g. python -m http.server 8124 --directory <dir>, open http://localhost:8124/, paste this file, then:
//   await linkCompat.suite("drivetrain.html", "src/pages/drivetrain.html", ["free_speed", "push_current", "sprint_time", "total_ratio"], "&dist=20&g1a=1&g1b=6.75")
//   await linkCompat.suite("mechanism.html", "src/pages/mechanism.html", ["total-ratio", "gr-min", "gr-max"], "&rat=15")
//   await linkCompat.suite("startup.html", "src/pages/startup.html", ["time_to_target"])
// Each result lists fields whose loaded value differs. A difference is only acceptable when it comes from a fixed
// error, and then it must be explained (see CLAUDE.md, "Saved links").
// The console may time out on long runs: start without await, keep the promise in a global, and check on it later.
window.linkCompat = (() => {
    async function snap(url, wait = 2500) {
        const f = document.createElement("iframe");
        f.style.cssText = "width:1200px;height:900px;position:fixed;left:-3000px;top:0";
        document.body.appendChild(f);
        const errs = [];
        f.src = url;
        await new Promise(r => { f.onload = r; });
        try { f.contentWindow.onerror = m => errs.push(String(m)); f.contentWindow.console.log = () => {}; } catch (e) { /* cross-origin */ }
        await new Promise(r => setTimeout(r, wait));
        const d = f.contentDocument, values = {};
        for (const e of d.querySelectorAll("input[id],select[id]"))
            values[e.id] = e.type === "checkbox" || e.type === "radio" ? (e.checked ? "^" : "$") : e.value;
        const text = ((d.querySelector("#recommendation")?.textContent || "") + " || " + (d.querySelector("#checks")?.textContent || "")).replace(/\s+/g, " ").trim();
        const res = { values, text, url: f.contentWindow.location.href, errs };
        f.remove();
        return res;
    }

    // equal as text, or as numbers within 0.6% (display rounding)
    function diff(a, b) {
        const out = [];
        for (const k in a.values) {
            if (!(k in b.values)) continue;
            const x = a.values[k], y = b.values[k], nx = parseFloat(x), ny = parseFloat(y);
            if (x === y || (isFinite(nx) && isFinite(ny) && Math.abs(nx - ny) <= Math.max(0.006, Math.abs(nx) * 0.006))) continue;
            out.push(`${k}: ${x} → ${y}`);
        }
        return out;
    }

    async function compare(oldPage, newPage, query) {
        const [o, n] = await Promise.all([snap(`/old/${oldPage}?${query}`), snap(`/new/${newPage}?${query}`)]);
        return { query, diffs: diff(o, n), errs: [...o.errs, ...n.errs], newText: n.text };
    }

    // One link per editable field of the old page, each changed away from its default, on top of `base`
    async function suite(oldPage, newPage, outputs = [], base = "", workers = 4) {
        const f = document.createElement("iframe");
        f.style.cssText = "position:fixed;left:-3000px";
        f.src = `/old/${oldPage}`;
        document.body.appendChild(f);
        await new Promise(r => { f.onload = r; });
        await new Promise(r => setTimeout(r, 1200));
        const baseKeys = new URLSearchParams(base);
        const fields = [...f.contentDocument.querySelectorAll("input[id],select[id]")]
            .filter(e => !e.disabled && !e.readOnly && !outputs.includes(e.id) && !baseKeys.has(e.id));
        const queries = ["=T" + base];
        for (const e of fields) {
            let v;
            if (e.tagName === "SELECT") v = e.id === "motor" ? "NEO 1.1" : [...e.options].map(o => o.value).find(o => o !== e.value && o !== "Custom");
            else if (e.type === "radio" || e.type === "checkbox") v = e.checked ? "$" : "^";
            else { const d = parseFloat(e.value); v = isFinite(d) && d !== 0 ? String(+(d * 1.37).toPrecision(4)) : "3"; }
            if (v !== undefined) queries.push(`=T${base}&${encodeURIComponent(e.id)}=${encodeURIComponent(v)}`);
        }
        f.remove();
        const results = [];
        let i = 0;
        await Promise.all(Array.from({ length: workers }, async () => {
            while (i < queries.length) results.push(await compare(oldPage, newPage, queries[i++]));
        }));
        return results.filter(r => r.diffs.length || r.errs.length);
    }

    return { snap, diff, compare, suite };
})();
