let BASE_URL = "https://kakuyomu.jp";
try {
    if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (error) {
}

function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?kakuyomu\.jp/i, BASE_URL);
}

function extractWorkId(url) {
    let m = String(url || "").match(/\/works\/(\d+)/);
    return m ? m[1] : "";
}

function fetchHtml(url) {
    return fetch(normalizeUrl(url), {
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
            "Accept-Language": "ja-JP,ja;q=0.9,en;q=0.8",
            "Referer": BASE_URL + "/"
        }
    });
}

function parseApolloState(doc) {
    let raw = doc.select("script#__NEXT_DATA__").html();
    if (!raw) return null;
    try {
        let data = JSON.parse(raw);
        if (data && data.props && data.props.pageProps && data.props.pageProps.__APOLLO_STATE__) {
            return data.props.pageProps.__APOLLO_STATE__;
        }
    } catch (error) {
    }
    return null;
}

function resolveRef(apollo, val) {
    if (!apollo || !val) return null;
    if (typeof val === "object" && val.__ref) {
        return apollo[val.__ref] || null;
    }
    return typeof val === "object" ? val : null;
}

function getAuthorName(apollo, work) {
    if (!apollo || !work || !work.author) return "";
    let user = resolveRef(apollo, work.author);
    if (!user) return "";
    return String(user.activityName || user.name || "");
}
