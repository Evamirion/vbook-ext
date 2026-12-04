load('config.js');

function buildPagedUrl(query, page) {
    let base = "";
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        base = normalizeUrl(query);
    } else {
        base = BASE_URL + "/search?q=" + encodeURIComponent(query);
    }
    if (page === "1") return base;
    return base + (base.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
}

function execute(query, page) {
    query = String(query || "").trim();
    page = String(page || "1");

    let url = buildPagedUrl(query, page);
    let res = fetchHtml(url);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let doc = res.html();
    let apollo = parseApolloState(doc);
    let seen = {};
    let items = [];

    // 1. Keep page display order by scanning /works/<id> links in DOM, enrich from __APOLLO_STATE__
    doc.select('a[href*="/works/"]').forEach(function (a) {
        let href = a.attr("href");
        let wm = href.match(/^\/works\/(\d+)$|^https?:\/\/[^/]+\/works\/(\d+)$/);
        if (!wm) return;
        let workId = wm[1] || wm[2];
        if (!workId || seen[workId]) return;

        let linkTitle = a.text().trim();
        if (!linkTitle) return;
        seen[workId] = true;

        let work = apollo ? apollo["Work:" + workId] : null;
        let name = work && work.title ? String(work.title) : linkTitle;
        let author = work ? getAuthorName(apollo, work) : "";
        let epCount = work && work.publicEpisodeCount != null ? (String(work.publicEpisodeCount) + " 話") : "";
        let statusTag = work && String(work.serialStatus || "").toUpperCase() === "COMPLETED" ? "完結済" : "";

        let descParts = [];
        if (author) descParts.push(author);
        if (epCount) descParts.push(epCount);

        items.push({
            name: name,
            cover: "",
            link: BASE_URL + "/works/" + workId,
            description: descParts.join(" · "),
            tag: statusTag
        });
    });

    // 2. Fallback: read directly from __APOLLO_STATE__ Work:* if DOM links were client-rendered
    if (items.length === 0 && apollo) {
        let keys = Object.keys(apollo);
        for (let i = 0; i < keys.length; i++) {
            let k = keys[i];
            if (k.indexOf("Work:") !== 0) continue;
            let w = apollo[k];
            if (!w || !w.id || !w.title) continue;
            let wid = String(w.id);
            if (seen[wid]) continue;
            seen[wid] = true;

            let author = getAuthorName(apollo, w);
            let ep = w.publicEpisodeCount != null ? (String(w.publicEpisodeCount) + " 話") : "";
            let desc = [];
            if (author) desc.push(author);
            if (ep) desc.push(ep);

            items.push({
                name: String(w.title),
                cover: "",
                link: BASE_URL + "/works/" + wid,
                description: desc.join(" · "),
                tag: String(w.serialStatus || "").toUpperCase() === "COMPLETED" ? "完結済" : ""
            });
        }
    }

    let nextNum = parseInt(page, 10) + 1;
    let hasNext = doc.select('a[href*="page=' + nextNum + '"]').size() > 0 ||
        (query.indexOf("/search") === 0 || query.indexOf("/") !== 0) && items.length >= 20;

    return Response.success(items, hasNext ? String(nextNum) : "");
}
