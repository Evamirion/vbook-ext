let BASE_URL = "https://ncode.syosetu.com";
try {
    if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (error) {
}

let API_URL = "https://api.syosetu.com/novelapi/api/";

function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/ncode\.syosetu\.com/i, BASE_URL);
}

function ensureTrailingSlash(url) {
    let parts = String(url || "").split("?");
    let pathPart = parts[0].replace(/\/+$/, "") + "/";
    return parts.length > 1 ? (pathPart + "?" + parts.slice(1).join("?")) : pathPart;
}

function extractNcode(url) {
    let m = String(url || "").match(/\/(n[0-9a-z]+)(?:\/|$)/i);
    return m ? m[1].toLowerCase() : "";
}

function fetchHtml(url) {
    return fetch(ensureTrailingSlash(url), {
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
            "Accept-Language": "ja-JP,ja;q=0.9,en;q=0.8"
        }
    });
}

function fetchNovelApi(queries) {
    queries = queries || {};
    queries.out = "json";
    return fetch(API_URL, {
        queries: queries,
        headers: {
            "Accept": "application/json",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
    });
}

let GENRE_MAP = {
    "101": "異世界〔恋愛〕",
    "102": "現実世界〔恋愛〕",
    "201": "ハイファンタジー",
    "202": "ローファンタジー",
    "301": "純文学",
    "302": "ヒューマンドラマ",
    "303": "歴史",
    "304": "推理",
    "305": "ホラー",
    "306": "アクション",
    "307": "コメディー",
    "401": "VRゲーム",
    "402": "宇宙",
    "403": "空想科学",
    "404": "パニック",
    "9901": "童話",
    "9902": "詩",
    "9903": "エッセイ",
    "9904": "リプレイ",
    "9999": "その他",
    "9801": "ノンジャンル"
};
