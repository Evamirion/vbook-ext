let BASE_URL = "https://roliascan.com";
try {
    if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (error) {
}

function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

function fixImageUrl(src) {
    if (!src) return "";
    src = String(src).trim();
    if (!src) return "";
    if (src.indexOf("//") === 0) return "https:" + src;
    if (src.charAt(0) === "/") return BASE_URL + src;
    return src;
}

function extractSlug(url) {
    let clean = String(url || "").split("?")[0].split("#")[0].replace(/\/+$/, "");
    let m = clean.match(/\/manga\/([^\/]+)$/i);
    return m ? m[1] : clean.substring(clean.lastIndexOf("/") + 1);
}

function apiGet(path, queries) {
    let opts = {
        headers: {
            "Accept": "application/json",
            "X-Requested-With": "XMLHttpRequest",
            "Referer": BASE_URL + "/"
        }
    };
    if (queries) opts.queries = queries;
    return fetch(BASE_URL + path, opts);
}

function apiPostJson(path, payload) {
    return fetch(BASE_URL + path, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "X-Requested-With": "XMLHttpRequest",
            "Origin": BASE_URL,
            "Referer": BASE_URL + "/"
        },
        body: JSON.stringify(payload)
    });
}

function resolveMangaId(url) {
    let str = String(url || "");
    let qm = str.match(/[?&]manga_id=(\d+)/);
    if (qm) return qm[1];

    let slug = extractSlug(str);
    let cacheKey = "rolia_id_" + slug;
    try {
        let cached = cacheStorage.getItem(cacheKey);
        if (cached && /^\d+$/.test(String(cached))) return String(cached);
    } catch (error) {
    }

    let pageUrl = normalizeUrl(str.split("?")[0].split("#")[0]);
    let res = fetch(pageUrl);
    if (!res.ok) return "";
    let doc = res.html();
    let mangaId = doc.select("body").attr("data-manga-id");
    if (mangaId) {
        mangaId = String(mangaId).trim();
        try {
            cacheStorage.setItem(cacheKey, mangaId);
        } catch (error) {
        }
        return mangaId;
    }
    return "";
}

function unescapeHtmlText(html) {
    if (!html) return "";
    return Html.parse("<div>" + String(html) + "</div>").text();
}
