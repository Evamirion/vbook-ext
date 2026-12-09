load('config.js');

function detectTrapIndex(html) {
    var m = /ul\.list-chapter\s*>\s*li:nth-child\((\d+)\)/.exec(html);
    if (m) return parseInt(m[1], 10) - 1;
    return -1;
}

function extractChaptersFromDoc(doc, seen, out) {
    var html = doc.html();
    var trapIndex = detectTrapIndex(html);
    var items = doc.select("#list-chapter ul.list-chapter > li");
    for (var i = 0; i < items.size(); i++) {
        if (i === trapIndex) continue;
        var a = items.get(i).select("a[href]").first();
        if (!a) continue;
        var href = a.attr("href").trim();
        if (!href || seen[href]) continue;
        seen[href] = true;
        var name = a.select(".chapter-text").text().trim();
        if (!name) name = a.attr("title").trim() || a.text().trim();
        out.push({
            name: name,
            url: absUrl(href),
            host: BASE_URL
        });
    }
}

function execute(url) {
    url = normalizeUrl(url);
    if (url.charAt(url.length - 1) !== "/") url += "/";
    var doc = fetchDoc(url);
    if (!doc) return Response.error("Không tải được mục lục");

    var seen = {};
    var chapters = [];
    extractChaptersFromDoc(doc, seen, chapters);

    var maxPage = 1;
    var pageLinks = doc.select("#pagination a[href]");
    for (var i = 0; i < pageLinks.size(); i++) {
        var href = pageLinks.get(i).attr("href");
        var m = /[?&]p=(\d+)/.exec(href);
        if (m) {
            var p = parseInt(m[1], 10);
            if (p > maxPage) maxPage = p;
        }
    }

    for (var page = 2; page <= maxPage; page++) {
        var pDoc = fetchDoc(url + "?p=" + page);
        if (pDoc) {
            extractChaptersFromDoc(pDoc, seen, chapters);
        }
    }

    return Response.success(chapters);
}
