function toNumber(value, fallback = 0) {
    if (value === "" || value === null || value === undefined) {
        return fallback;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function formatValue(value, digits = 3) {
    return +(toNumber(value).toFixed(digits));
}

// Display rounding: about 3 significant figures, whole numbers from 100 up
function nice(v) {
    return !Number.isFinite(v) ? "" : Math.abs(v) >= 100 ? Math.round(v) : +v.toPrecision(3);
}

// Gear ratios: whole numbers from 10 up
function fmtR(r) {
    return r >= 10 ? Math.round(r) : nice(r);
}

function loadJson(path) {
    return new Promise((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open("GET", path, true);
        request.onload = function() {
            if (request.status >= 200 && request.status < 300) {
                try {
                    resolve(JSON.parse(request.responseText));
                } catch (error) {
                    reject(error);
                }
            } else {
                reject(new Error(`Failed to load ${path}: ${request.status}`));
            }
        };
        request.onerror = function() {
            reject(new Error(`Network error loading ${path}`));
        };
        request.send();
    });
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { toNumber, formatValue, nice, fmtR, loadJson };
}