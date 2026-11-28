load("config.js");
function execute(url) {
    url = normalizeUrl(url);
    var response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html();

    var name = doc.select("h1.book-title").text();
    var author = doc.select("p.info-author a").text();
    var coverImg = doc.select("#dfmimg img").first();
    var cover = "";
    if (coverImg) {
        cover = coverImg.attr("src");
        if (cover && cover.indexOf("/static/default/img/nocover") !== -1) {
            cover = "";
        }
        if (cover) cover = normalizeUrl(cover);
    }
    var description = doc.select("#intro").html();

    var statusText = "";
    var metaItems = doc.select("ul.info-meta li");
    metaItems.forEach(function (li) {
        var t = li.text();
        if (t.indexOf("連載") !== -1 || t.indexOf("完本") !== -1 || t.indexOf("完结") !== -1) {
            statusText = t;
        }
    });
    var ongoing = statusText.indexOf("完本") === -1 && statusText.indexOf("完结") === -1;

    var detail = "";
    var latestEl = doc.select("p.info-latest").first();
    if (latestEl) detail = latestEl.text();
    var updatedEl = doc.select("p.info-updated").first();
    if (updatedEl) detail = detail + "\n" + updatedEl.text();

    var category = doc.select("meta[property=og:novel:category]").attr("content");

    var genres = [];
    if (category) {
        genres.push({ title: category, input: "/trxs", script: "search.js" });
    }

    return Response.success({
        name: name,
        author: author,
        cover: cover,
        description: description,
        detail: detail,
        url: url,
        type: "novel",
        format: "novel",
        ongoing: ongoing,
        genres: genres
    });
}
