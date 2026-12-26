// npm run docs: rebuilds the PDF of every src/docs/*.tex, including all_docs.pdf (which reads the other .tex files).
// Builds in a temp folder, so the editor's own build files aren't touched; a PDF is replaced only if its build worked.
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const docs = path.join(__dirname, "../src/docs");
const tmp = path.join(os.tmpdir(), "amb-docs-build");  // always the same: the PDF's ID depends on the path
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp);
fs.writeFileSync(path.join(docs, "version.tex"), `v${require("../package.json").version}\n`);  // shown under every title
const parts = ["version.tex", "preamble.tex"];  // read by the docs, not docs themselves
const names = fs.readdirSync(docs).filter(f => f.endsWith(".tex") && !parts.includes(f)).map(f => f.slice(0, -4));
// a fixed date in the PDF, so a doc that didn't change gives the same file and git shows no change
const env = { ...process.env, SOURCE_DATE_EPOCH: "0" };

const build = name => new Promise(resolve => {
    const out = path.join(tmp, name);  // one folder each: they build at the same time
    const fail = msg => { console.error(`FAIL ${name}: ${msg}`); process.exitCode = 1; resolve(); };
    spawn("latexmk", ["-pdf", "-interaction=nonstopmode", "-file-line-error", `-outdir=${out}`, `${name}.tex`], { cwd: docs, env, stdio: "ignore" })
        .on("error", e => fail(e.message))
        .on("close", code => {
            if (code) {
                const log = path.join(out, `${name}.log`);
                const errors = fs.existsSync(log) ? fs.readFileSync(log, "latin1").split(/\r?\n/).filter(l => /^!|\.tex:\d+: /.test(l)) : [];
                return fail(errors.join("\n  ") || `latexmk stopped with code ${code}`);
            }
            try { fs.copyFileSync(path.join(out, `${name}.pdf`), path.join(docs, `${name}.pdf`)); }
            catch (e) { return fail(`${e.message} (is the PDF open in a viewer?)`); }
            console.log(`ok   ${name}`);
            resolve();
        });
});

const all = fs.readFileSync(path.join(docs, "all_docs.tex"), "utf8");
for (const n of names)
    if (n !== "all_docs" && !all.includes(`{${n}}`)) console.warn(`WARNING: ${n} has no \\calculator line in all_docs.tex, so all_docs.pdf leaves it out`);

Promise.all(names.map(build)).then(() => fs.rmSync(tmp, { recursive: true, force: true }));
