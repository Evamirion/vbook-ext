load("config.js");
function execute(url) {
    url = normalizeUrl(url);
    var response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html();

    var rawTitle = doc.select("h1.bookname").text();
    var title = rawTitle.replace(/\s*[\(（]\d+\/\d+[\)）]\s*$/, "");

    doc.select("#booktxt script").forEach(function (el) { el.remove(); });
    doc.select("#booktxt ins.adsbygoogle").forEach(function (el) { el.remove(); });
    doc.select("#booktxt > div").forEach(function (el) { el.remove(); });

    var content = doc.select("#booktxt").html();

    var nextPageLink = doc.select(".bottem2 a[href*=page=]").first();
    if (!nextPageLink) {
        nextPageLink = doc.select(".bottem1 a[href*=page=]").first();
    }

    while (nextPageLink) {
        var nextText = nextPageLink.text();
        if (nextText.indexOf("下一頁") === -1) break;

        var nextHref = nextPageLink.attr("href");
        if (!nextHref) break;

        var nextUrl = normalizeUrl(nextHref);
        var nextResp = fetch(nextUrl);
        if (!nextResp.ok) break;
        var nextDoc = nextResp.html();

        nextDoc.select("#booktxt script").forEach(function (el) { el.remove(); });
        nextDoc.select("#booktxt ins.adsbygoogle").forEach(function (el) { el.remove(); });
        nextDoc.select("#booktxt > div").forEach(function (el) { el.remove(); });

        content = content + nextDoc.select("#booktxt").html();

        nextPageLink = nextDoc.select(".bottem2 a[href*=page=]").first();
        if (!nextPageLink) {
            nextPageLink = nextDoc.select(".bottem1 a[href*=page=]").first();
        }
    }

    return Response.success(content, title);
}
