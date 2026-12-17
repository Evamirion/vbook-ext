load('config.js');

function buildPagedUrl(query, pageNum) {
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        let base = normalizeUrl(stripHash(query)).replace(/\/+$/, "");
        if (pageNum <= 1) return base;
        return base + "/" + String(pageNum);
    }
    let encoded = encodeURIComponent(query);
    if (pageNum <= 1) {
        return BASE_URL + "/s/" + encoded + "?q=" + encoded;
    }
    return BASE_URL + "/s/" + encoded + "/" + String(pageNum);
}

function execute(query, page) {
    query = String(query || "").trim();
    let pageNum = parseInt(page || "1", 10) || 1;
    if (!query) query = "/c/all/day";

    let url = buildPagedUrl(query, pageNum);
    let res = fetchHtml(url);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let doc = res.html();
    let items = [];
    let seen = {};

    doc.select("li.novel-item-wrapper").forEach(function (el) {
        let a = el.select("a").first();
        let href = a.attr("href");
        if (!href) return;
        let link = normalizeUrl(stripHash(href));
        if (seen[link]) return;
        seen[link] = true;

        let name = el.select(".novel-item-title").first().text().trim();
        if (!name) name = a.text().trim();
        if (!name) return;

        let cover = fixImageUrl(el.select("img").first().attr("src"));
        let author = el.select(".novel-item-author a").first().text().trim();
        if (!author) author = el.select(".novel-item-author").first().text().trim();
        let newest = el.select(".novel-item-newest-chapter a").first().text().trim();
        let dateText = el.select(".novel-item-date").first().text().trim();

        let descParts = [];
        if (author) descParts.push(author);
        if (newest) descParts.push(newest);

        items.push({
            name: name,
            cover: cover,
            link: link,
            description: descParts.join(" · "),
            tag: dateText
        });
    });

    let nextHref = doc.select("ul.nav.paginate li.active + li a, .nav.paginate li.active + li a").first().attr("href");
    let hasNext = Boolean(nextHref) && items.length > 0;

    return Response.success(items, hasNext ? String(pageNum + 1) : "");
}
