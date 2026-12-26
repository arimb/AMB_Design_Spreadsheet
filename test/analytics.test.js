const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const src = path.join(__dirname, "../src");
const code = fs.readFileSync(path.join(src, "js/ui/analytics.js"), "utf8");

function hits(url, { referrer = "", webdriver = false } = {}) {
    const sent = [];
    vm.runInNewContext(code, {
        location: new URL(url), URL, URLSearchParams, screen: { width: 1920 },
        document: { referrer }, navigator: { webdriver, sendBeacon: u => sent.push(Object.fromEntries(new URL(u).searchParams)) }
    });
    return sent;
}

test("one path per page", () => {
    for (const [url, p] of [["/", "/"], ["/index.html", "/"], ["/mechanism?2=Arm&load=5", "/mechanism"], ["/mechanism.html#startup", "/mechanism"],
        ["/pages/mechanism.html", "/mechanism"], ["/archive/index.html", "/archive"], ["/archive/", "/archive"]])
        assert.equal(hits("https://ambcalc.com" + url)[0].p, p);
});

test("link parameters are never sent", () => {
    assert.deepEqual(hits("https://ambcalc.com/mechanism?2=My+Arm&z=1&utm_source=cd#startup"), [{ p: "/mechanism", r: "", s: "1920" }]);
});

test("referrer: other sites only", () => {
    assert.equal(hits("https://ambcalc.com/", { referrer: "https://www.chiefdelphi.com/" })[0].r, "https://www.chiefdelphi.com/");
    assert.equal(hits("https://ambcalc.com/", { referrer: "https://ambcalc.com/mechanism" })[0].r, "");
});

test("not counted: desktop app, localhost, previews, automated browsers", () => {
    for (const url of ["file:///C:/app/src/pages/mechanism.html", "http://localhost:8124/", "https://x--ambcalc.netlify.app/"]) assert.equal(hits(url).length, 0);
    assert.equal(hits("https://ambcalc.com/", { webdriver: true }).length, 0);
});

test("every page loads it (startup only redirects)", () => {
    const pages = fs.readdirSync(path.join(src, "pages")).filter(f => f.endsWith(".html") && f !== "startup.html").map(f => "pages/" + f);
    for (const f of [...pages, "archive/index.html"]) assert.match(fs.readFileSync(path.join(src, f), "utf8"), /src="\.\.\/js\/ui\/analytics\.js"/, f);
});
