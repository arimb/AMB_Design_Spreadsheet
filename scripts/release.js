// npm run release: tests, builds the Windows installer and publishes it as the GitHub Release
// that the home page's OFFLINE INSTALLER button links to (tag = package.json version).
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

process.chdir(path.join(__dirname, ".."));
const { version } = require("../package.json");
const run = cmd => execSync(cmd, { stdio: "inherit" });
const read = cmd => execSync(cmd, { encoding: "utf8" }).trim();
const stop = msg => { console.error("Not released: " + msg); process.exit(1); };

if (fs.readFileSync("src/docs/version.tex", "utf8").trim() !== "v" + version) stop("the docs show another version: npm run docs, then commit.");
run("node scripts/stamp_version.js");
if (read("git status --porcelain")) stop("commit your changes first (git status).");
const commit = read("git rev-parse HEAD");
run("git fetch --quiet");
if (!read("git branch -r --contains " + commit)) stop("push this commit first.");
if (read(`git ls-remote --tags origin refs/tags/${version}`)) stop(`tag ${version} already exists, raise the version in package.json.`);
run("gh auth status");

for (const f of fs.readdirSync("test").filter(f => f.endsWith(".test.js"))) run("node test/" + f);

const exe = `out/make/squirrel.windows/x64/AMB Robotics Calculator-${version} Setup.exe`;
fs.rmSync(exe, { force: true }); // never publish an older build
run("npm run make");
if (!fs.existsSync(exe)) stop("the build did not make " + exe);
if (read("git rev-parse HEAD") !== commit || read("git status --porcelain")) stop("files changed during the build, run it again.");

run(`gh release create ${version} "${exe}" --target ${commit} --title "${version}" --generate-notes`);

const asset = `AMB.Robotics.Calculator-${version}.Setup.exe`; // name used by src/pages/index.html
const assets = JSON.parse(read(`gh release view ${version} --json assets`)).assets.map(a => a.name);
if (!assets.includes(asset)) {
    console.error(`Released, but the download button will not work: expected ${asset}, GitHub has ${assets.join(", ")}`);
    process.exit(1);
}
console.log(`Released ${version}. The download button works once this version is deployed.`);
