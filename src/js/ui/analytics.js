// Counts page views on GoatCounter: https://ambcalc.goatcounter.com
(function () {
    // Only the public site: not the desktop app, localhost or Netlify previews
    if (!/^(www\.)?ambcalc\.com$/.test(location.hostname) || navigator.webdriver) return;

    // Only the page, never the link's parameters. /mechanism.html, /mechanism and /pages/mechanism.html are one page
    const page = location.pathname.replace(/^\/pages(?=\/)/, "").replace(/(\/index)?(\.html)?\/?$/, "") || "/";
    const ownPage = document.referrer.startsWith(location.origin + "/");
    navigator.sendBeacon("https://ambcalc.goatcounter.com/count?" + new URLSearchParams({ p: page, r: ownPage ? "" : document.referrer, s: screen.width }));
})();
