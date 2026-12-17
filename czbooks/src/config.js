let BASE_URL = "https://czbooks.net";
try {
    if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (error) {
}

function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).trim();
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?czbooks\.net/i, BASE_URL);
}

function fixImageUrl(src) {
    if (!src) return "";
    src = String(src).trim();
    if (!src) return "";
    if (src.indexOf("//") === 0) return "https:" + src;
    if (src.charAt(0) === "/") return BASE_URL + src;
    return src;
}

function stripHash(url) {
    return String(url || "").split("#")[0];
}

function fetchHtml(url) {
    return fetch(normalizeUrl(stripHash(url)), {
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
            "Referer": BASE_URL + "/"
        }
    });
}
