var BASE_URL = "https://m.tongrenxiaoshuo.com";
try {
    if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, "");
} catch (error) {
}

function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.|m\.)?[^\/?#]+/i, BASE_URL);
}
