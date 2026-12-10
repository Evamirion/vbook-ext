load("config.js");

function execute(url) {
    var doc = fetchDoc(url);
    if (!doc) return null;

    var items = [];
    var seen = {};
    var links = doc.select("a.chapter_link");
    if (links.size() === 0) {
        var pathMatch = resolveUrl(url).match(/https?:\/\/[^\/]+(\/novel\/[^\/?#]+)/i);
        if (pathMatch) {
            links = doc.select("a[href*='" + pathMatch[1] + "/']");
        }
    }

    for (var i = 0; i < links.size(); i++) {
        var link = links.get(i);
        var href = link.attr("href");
        if (!href || href.indexOf("?page=") !== -1) continue;
        var fullUrl = resolveUrl(href);
        if (seen[fullUrl]) continue;
        seen[fullUrl] = true;

        link.select(".small, small, time, .date, .chapter-date").remove();
        var title = link.text().replace(/\s+/g, " ").trim();
        items.push({
            name: title || ("Chapter " + (i + 1)),
            url: fullUrl,
            host: BASE_URL
        });
    }

    items.reverse();
    return Response.success(items);
}
