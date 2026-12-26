// Counts page views on GoatCounter: https://ambcalc.goatcounter.com
(function () {
    // Only the public site: not the desktop app, localhost or Netlify previews
    if (!/^((www|v1)\.)?ambcalc\.com$/.test(location.hostname) || navigator.webdriver) return;

    // Only the page, never the link's parameters. /mechanism.html and /mechanism are one page
    // v1.ambcalc.com is listed as /v1/...: GoatCounter does not store the domain
    const page = (location.hostname.startsWith("v1.") ? "/v1" : "") + location.pathname.replace(/(\/index)?(\.html)?\/?$/, "") || "/";
    const ownPage = document.referrer.startsWith(location.origin + "/");
    navigator.sendBeacon("https://ambcalc.goatcounter.com/count?" + new URLSearchParams({ p: page, r: ownPage ? "" : document.referrer, s: screen.width }));
})();
