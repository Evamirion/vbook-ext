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

function execute(query, page) {
    query = String(query || "").trim();
    page = String(page || "1");

    let queries = {
        page: page,
        limit: "24",
        sort_by: "lastupdate",
        sort_order: "desc",
        tag_mode: "AND",
        adult_mode: "all"
    };

    let isFilterInput = /^(sort|type|demo|status|tag|lang)=/.test(query);
    if (isFilterInput) {
        let f = parseFilterQuery(query);
        if (f.sort) queries.sort_by = f.sort;
        if (f.type) queries.type = f.type;
        if (f.demo) queries.publicationDemographic = f.demo;
        if (f.status) queries.status = f.status;
        if (f.tag) queries.included_tags = f.tag;
        if (f.lang === "all") {
            // Explicitly show all languages
        } else if (f.lang) {
            queries.chapterLanguage = f.lang;
        } else if (LANG_FILTER_ON && FILTER_LIST_BY_LANG && TARGET_LANG) {
            queries.chapterLanguage = TARGET_LANG;
        }
    } else {
        if (query) queries.keyword = query;
        if (LANG_FILTER_ON && FILTER_LIST_BY_LANG && TARGET_LANG) {
            queries.chapterLanguage = TARGET_LANG;
        }
    }

    let response = apiGet("/api/v1/title/search-advanced", queries);
    if (!response.ok) return Response.error("HTTP " + response.status);

    let json = response.json();
    let items = mapTitleItems(json && json.data ? json.data : []);
    let pagination = json && json.pagination ? json.pagination : null;
    let curPage = pagination && pagination.page ? parseInt(pagination.page, 10) : parseInt(page, 10);
    let totalPages = pagination && pagination.total_pages ? parseInt(pagination.total_pages, 10) : 0;
    let hasNext = totalPages > 0 ? (curPage < totalPages) : (items.length >= 24);

    return Response.success(items, hasNext ? String(curPage + 1) : "");
}
