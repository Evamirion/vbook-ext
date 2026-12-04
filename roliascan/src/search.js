load('config.js');

function parseFilterQuery(str) {
    let map = {};
    let parts = str.split("&");
    for (let i = 0; i < parts.length; i++) {
        let kv = parts[i].split("=");
        if (kv.length >= 2) {
            map[kv[0]] = decodeURIComponent(kv.slice(1).join("="));
        }
    }
    return map;
}

function extractItemsArray(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw.results)) return raw.results;
    if (Array.isArray(raw.data)) return raw.data;
    if (Array.isArray(raw.mangas)) return raw.mangas;
    if (Array.isArray(raw.items)) return raw.items;
    return [];
}

function mapList(rawList, seen) {
    let items = [];
    for (let i = 0; i < rawList.length; i++) {
        let it = rawList[i];
        if (!it) continue;
        if (String(it.type || "") === "Novel") continue;

        let itemUrl = it.url ? String(it.url).trim() : "";
        if (!itemUrl && it.slug) {
            itemUrl = BASE_URL + "/manga/" + String(it.slug);
        }
        if (!itemUrl) continue;

        let link = normalizeUrl(itemUrl).replace(/\/+$/, "");
        let key = String(it.id || link);
        if (seen[key]) continue;
        seen[key] = true;

        if (it.id && link.indexOf("manga_id=") === -1) {
            link = link + "?manga_id=" + String(it.id);
        }

        let name = unescapeHtmlText(it.title || it.name || "");
        if (!name) continue;

        let cover = fixImageUrl(it.cover || it.thumbnail || it.image || "");
        let desc = it.chapter ? ("Ch. " + String(it.chapter)) : String(it.type || "");
        let tag = String(it.status || "");

        items.push({
            name: name,
            cover: cover,
            link: link,
            description: desc,
            tag: tag
        });
    }
    return items;
}

function execute(query, page) {
    query = String(query || "").trim();
    let appPage = parseInt(page || "1", 10) || 1;
    let seen = {};

    let isFilterInput = /^(sort|genre|type|status)=/.test(query);

    if (!isFilterInput && query) {
        let sRes = apiPostJson("/wp-json/manga/v1/search", { query: query });
        if (sRes.ok) {
            let sJson = sRes.json();
            let sList = extractItemsArray(sJson);
            let sItems = mapList(sList, seen);
            if (sItems.length > 0) {
                return Response.success(sItems, "");
            }
        }
    }

    let sortVal = "post_desc";
    let genresArr = [];
    let typesArr = [];
    let statusesArr = [];

    if (isFilterInput) {
        let f = parseFilterQuery(query);
        if (f.sort) sortVal = f.sort;
        if (f.genre) {
            let gid = parseInt(f.genre, 10);
            if (!isNaN(gid)) genresArr = [gid];
        }
        if (f.type) typesArr = [f.type];
        if (f.status) statusesArr = [f.status];
    }

    if (sortVal === "post_desc" && !query.match(/(genre|type|status)=/) && (isFilterInput || !query)) {
        let lRes = apiPostJson("/wp-json/manga/v1/latest-chapters", { page: appPage });
        if (lRes.ok) {
            let lJson = lRes.json();
            let lList = extractItemsArray(lJson);
            let lItems = mapList(lList, seen);
            if (lItems.length > 0) {
                return Response.success(lItems, lList.length >= 12 ? String(appPage + 1) : "");
            }
        }
    }

    let payload = {
        page: appPage,
        search: isFilterInput ? "" : query,
        years: "[]",
        genres: JSON.stringify(genresArr),
        types: JSON.stringify(typesArr),
        statuses: JSON.stringify(statusesArr),
        sort: sortVal,
        genreMatchMode: "any"
    };

    let res = apiPostJson("/wp-json/manga/v1/load", payload);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let rawList = extractItemsArray(res.json());
    let items = mapList(rawList, seen);
    let hasNext = rawList.length >= 24;

    return Response.success(items, hasNext ? String(appPage + 1) : "");
}
