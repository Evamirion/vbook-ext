function execute(url) {
    var BASE_URL = "https://18xsb.com";
    var target = url.indexOf("http") === 0 ? url : BASE_URL + (url.indexOf("/") === 0 ? url : "/" + url);
    target = target.replace(/\/+$/, "") + "/";

    var response = fetch(target);
    if (!response || !response.ok) return null;

    var doc = response.html();
    var name = doc.select(".booktitle").text().trim();
    if (!name) name = doc.select("meta[property='og:novel:book_name']").attr("content").trim();
    if (!name) return null;

    var cover = doc.select(".bookcover img").attr("src");
    if (!cover) cover = doc.select("meta[property='og:image']").attr("content").trim();
    if (cover && cover.indexOf("http") !== 0) {
        cover = BASE_URL + (cover.indexOf("/") === 0 ? cover : "/" + cover);
    }

    var author = doc.select(".booktag a.red").text().trim();
    if (!author) author = doc.select("meta[property='og:novel:author']").attr("content").trim();

    var introEl = doc.select(".bookintro").first();
    var description = "";
    if (introEl) {
        introEl.select("img").remove();
        description = introEl.html();
    } else {
        description = doc.select("meta[property='og:description']").attr("content");
    }

    var status = doc.select(".booktag span.red").text().trim();
    if (!status) status = doc.select("meta[property='og:novel:status']").attr("content").trim();
    var ongoing = status.indexOf("完结") === -1 && status.indexOf("全本") === -1;

    var detailText = "作者：" + author;
    var genreText = doc.select("meta[property='og:novel:category']").attr("content").trim();
    if (genreText) detailText += "<br>分类：" + genreText;
    if (status) detailText += "<br>状态：" + status;
    var updateTime = doc.select(".booktime").text().trim();
    if (updateTime) detailText += "<br>" + updateTime;

    return Response.success({
        name: name,
        cover: cover,
        author: author,
        description: description,
        detail: detailText,
        ongoing: ongoing,
        host: BASE_URL
    });
}
