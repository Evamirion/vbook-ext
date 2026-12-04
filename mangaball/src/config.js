let BASE_URL = "https://mangaball.net";
try {
    if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (error) {
}

let LANG_FILTER_ON = true;
try {
    if (typeof ENABLE_LANG_FILTER !== "undefined") {
        LANG_FILTER_ON = (String(ENABLE_LANG_FILTER) === "true");
    }
} catch (error) {
}

let TARGET_LANG = "vi";
try {
    if (CHAPTER_LANG) {
        let l = String(CHAPTER_LANG).toLowerCase().trim();
        if (l === "vi" || l === "en") TARGET_LANG = l;
    }
} catch (error) {
}

let FILTER_LIST_BY_LANG = true;
try {
    if (typeof FILTER_SEARCH_LANG !== "undefined") {
        FILTER_LIST_BY_LANG = (String(FILTER_SEARCH_LANG) === "true");
    }
} catch (error) {
}

let COVER_BASE_URL = "https://bulbasaur.poke-black-and-white.net/covers/";

function getLangLabel() {
    if (!LANG_FILTER_ON) return "Tất cả";
    return TARGET_LANG === "en" ? "EN" : "VI";
}

function getLangFullName() {
    return TARGET_LANG === "en" ? "Tiếng Anh" : "Tiếng Việt";
}

function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

function resolveCover(image) {
    if (!image) return "";
    let cover = "";
    if (image.cover && image.cover.path) {
        let p = String(image.cover.path);
        if (p.indexOf("http://") === 0 || p.indexOf("https://") === 0) {
            cover = p;
        } else if (p.indexOf("//") === 0) {
            cover = "https:" + p;
        } else {
            cover = COVER_BASE_URL + p.replace(/^\/+/, "");
        }
    } else if (image.file) {
        cover = String(image.file);
    } else if (image.cdn_mangadex) {
        cover = String(image.cdn_mangadex);
    } else if (image.cdn_mangaupdates) {
        cover = String(image.cdn_mangaupdates);
    } else if (image.cdn_mangaupdate) {
        cover = String(image.cdn_mangaupdate);
    }
    if (cover.indexOf("//") === 0) cover = "https:" + cover;
    return cover;
}

function extractTitleId(url) {
    let clean = String(url || "").split("?")[0].split("#")[0].replace(/\/+$/, "");
    let m = clean.match(/\/title-detail\/([^\/]+)$/i);
    let slug = m ? m[1] : clean.substring(clean.lastIndexOf("/") + 1);
    let hex = slug.match(/([a-f0-9]{24})$/i);
    return hex ? hex[1] : slug;
}

function extractChapterId(url) {
    let clean = String(url || "").split("?")[0].split("#")[0].replace(/\/+$/, "");
    let m = clean.match(/\/chapter-detail\/([^\/]+)$/i);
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

function mapTitleItems(list) {
    let items = [];
    if (!list || !list.length) return items;
    for (let i = 0; i < list.length; i++) {
        let it = list[i];
        if (!it || !it.id || !it.name) continue;
        items.push({
            name: String(it.name),
            cover: resolveCover(it.image),
            link: BASE_URL + "/title-detail/" + String(it.id),
            description: "",
            tag: ""
        });
    }
    return items;
}
