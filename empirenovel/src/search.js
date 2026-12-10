load("config.js");

function execute(key, page) {
    if (!page) page = "1";
    var target = "/novels-list?search=" + encodeURIComponent(key) + (page === "1" ? "" : "&page=" + page);
    var doc = fetchDoc(target);
    if (!doc) return Response.error("Không tìm kiếm được trên EmpireNovel.");

    var data = [];
    var seen = {};
    var links = doc.select("a[href*='/novel/']");
    for (var i = 0; i < links.size(); i++) {
        var a = links.get(i);
        var href = a.attr("href");
        if (!href) continue;
        var clean = resolveUrl(href).split("#")[0].split("?")[0].replace(/\/+$/, "");
        if (!/\/novel\/[^\/]+$/.test(clean) || seen[clean]) continue;

        var parent = a.parent();
        var title = a.attr("title") || "";
        if (!title) {
            var imgInA = a.select("img").first();
            if (imgInA) title = imgInA.attr("alt") || "";
        }
        if (!title) title = a.text().trim();
        if (!title && parent) {
            var h = parent.select("h1, h2, h3, h4, h5, .title").first();
            if (h) title = h.text().trim();
        }
        if (!title) continue;

        var cover = "";
        var img = a.select("img").first() || (parent ? parent.select("img").first() : null);
        if (img) {
            cover = img.attr("data-src") || img.attr("data-lazy-src") || img.attr("src") || "";
            if (cover && cover.indexOf("data:image") !== 0) {
                cover = resolveUrl(cover);
            } else {
                cover = "";
            }
        }

        seen[clean] = true;
        data.push({
            name: title,
            link: clean,
            cover: cover,
            description: "",
            host: BASE_URL
        });
    }
    return Response.success(data);
}
