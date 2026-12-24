// Counts page views on GoatCounter: https://ambcalc.goatcounter.com
(function () {
    // Only the public site: not the desktop app, localhost or Netlify previews
    if (!/^((www|v1)\.)?ambcalc\.com$/.test(location.hostname) || navigator.webdriver) return;
    const send = hit => navigator.sendBeacon("https://ambcalc.goatcounter.com/count?" + new URLSearchParams({ ...hit, s: screen.width }));

    // The link as it was opened: the page may have rewritten the address bar by now
    const { pathname, search, hash } = new URL(performance.getEntriesByType("navigation")[0]?.name || location.href);
    // /mechanism.html and /mechanism are one page
    // v1.ambcalc.com is listed as /v1/...: GoatCounter does not store the domain
    const page = (location.hostname.startsWith("v1.") ? "/v1" : "") + pathname.replace(/(\/index)?(\.html)?\/?$/, "") || "/";
    const ownPage = document.referrer.startsWith(location.origin + "/");
    send({ p: page, q: search, r: ownPage ? "" : document.referrer });

    // The full link goes in a separate event: in a page path GoatCounter sorts the parameters, and their order matters.
    // shortcut: GoatCounter refuses paths over 2048 bytes, so longer links are cut off
    if (search) send({ p: (page + search + hash).slice(0, 2048), e: true });
})();
