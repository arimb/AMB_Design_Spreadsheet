const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const src = path.join(__dirname, "../src");
const code = fs.readFileSync(path.join(src, "js/ui/analytics.js"), "utf8");

// opened: the link before the page rewrote the address bar
function hits(url, { referrer = "", webdriver = false, opened = url } = {}) {
    const sent = [];
    vm.runInNewContext(code, {
        location: new URL(url), URL, URLSearchParams, screen: { width: 1920 }, performance: { getEntriesByType: () => [{ name: opened }] },
        document: { referrer }, navigator: { webdriver, sendBeacon: u => sent.push(Object.fromEntries(new URL(u).searchParams)) }
    });
    return sent;
}

test("one path per page", () => {
    for (const [url, p] of [["/", "/"], ["/index.html", "/"], ["/mechanism?2=Arm&load=5", "/mechanism"], ["/mechanism.html#startup", "/mechanism"],
        ["/pages/mechanism.html", "/mechanism"], ["/archive/index.html", "/archive"], ["/archive/", "/archive"]])
        assert.equal(hits("https://ambcalc.com" + url)[0].p, p);
});

test("full link sent as opened, as an event, only when it has parameters", () => {
    const opened = "https://ambcalc.com/mechanism?2=My+Arm&z=1&a=2&utm_source=cd#startup";
    const [view, link, ...rest] = hits("https://ambcalc.com/mechanism?2=My+Arm&z=9", { opened });
    assert.equal(view.q, "?2=My+Arm&z=1&a=2&utm_source=cd");
    assert.deepEqual([link.p, link.e, rest.length], ["/mechanism?2=My+Arm&z=1&a=2&utm_source=cd#startup", "true", 0]);
    assert.equal(hits("https://ambcalc.com/mechanism").length, 1);
    assert.equal(hits("https://ambcalc.com/mechanism?a=" + "1".repeat(3000))[1].p.length, 2048);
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
