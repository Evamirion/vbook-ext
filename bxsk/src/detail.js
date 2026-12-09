load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    if (url.charAt(url.length - 1) !== "/") url += "/";
    var doc = fetchDoc(url);
    if (!doc) return Response.error("Không tải được thông tin truyện");

    var name = doc.select("meta[property=og:novel:book_name]").attr("content").trim();
    if (!name) name = doc.select("h3.title").text().trim();

    var cover = doc.select("meta[property=og:image]").attr("content").trim();
    if (!cover) cover = doc.select(".book img").attr("src").trim();
    if (cover) cover = absUrl(cover);

    var author = doc.select("meta[property=og:novel:author]").attr("content").trim();
    if (!author) author = doc.select(".info-chitiet a[itemprop=author]").text().trim();

    var descEl = doc.select(".desc-text").first();
    var description = "";
    if (descEl) {
        descEl.select(".short-content").remove();
        description = descEl.text().trim();
    }
    if (!description) {
        description = doc.select("meta[name=description]").attr("content").trim();
    }

    var status = doc.select("meta[property=og:novel:status]").attr("content").trim();
    var updateTime = doc.select("meta[property=og:novel:update_time]").attr("content").trim();
    var category = doc.select("meta[property=og:novel:category]").attr("content").trim();

    var ongoing = status.indexOf("完") === -1;

    var detailParts = [];
    if (category) detailParts.push("分类: " + category);
    if (status) detailParts.push("状态: " + status);
    if (updateTime) detailParts.push("更新: " + updateTime);

    var genres = [];
    var genreLinks = doc.select(".info-chitiet a[itemprop=genre]");
    for (var i = 0; i < genreLinks.size(); i++) {
        var g = genreLinks.get(i);
        var gHref = g.attr("href").trim();
        var gTitle = g.text().trim().replace(/^#/, "");
        if (gHref && gTitle && (gHref.indexOf("/booklist") === 0 || gHref.indexOf("/genre/") === 0)) {
            genres.push({
                title: gTitle,
                input: gHref,
                script: "list.js"
            });
        }
    }

    return Response.success({
        name: name,
        cover: cover,
        author: author,
        description: description,
        detail: detailParts.join("<br>"),
        ongoing: ongoing,
        genres: genres,
        nsfw: true,
        host: BASE_URL
    });
}
