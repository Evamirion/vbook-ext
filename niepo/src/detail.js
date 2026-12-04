function execute(url) {
    var BASE_URL = "https://m.niepo.net";
    var target = url.indexOf("http") === 0 ? url : BASE_URL + (url.indexOf("/") === 0 ? url : "/" + url);
    target = target.replace(/\/+$/, "") + "/";

    var response = fetch(target);
    if (!response || !response.ok) return null;

    var doc = response.html();
    var name = doc.select(".detail .name strong").text().trim();
    if (!name) name = doc.select("meta[property='og:novel:book_name']").attr("content").trim();
    if (!name) return null;

    var cover = doc.select(".detail img").attr("src");
    if (!cover) cover = doc.select("meta[property='og:image']").attr("content").trim();
    if (cover && cover.indexOf("http") !== 0) {
        cover = BASE_URL + (cover.indexOf("/") === 0 ? cover : "/" + cover);
    }

    var author = doc.select(".detail .author a").text().trim();
    if (!author) author = doc.select("meta[property='og:novel:author']").attr("content").trim();

    var description = doc.select(".box .intro").html();
    if (!description) description = doc.select("meta[property='og:description']").attr("content");

    var status = doc.select("meta[property='og:novel:status']").attr("content").trim();
    if (!status) status = doc.select(".detail span.layui-btn-danger").text().trim();
    var ongoing = status.indexOf("完") === -1;

    var genreText = doc.select("meta[property='og:novel:category']").attr("content").trim();
    var updateTime = doc.select("meta[property='og:novel:update_time']").attr("content").trim();

    var detailText = "作者：" + author;
    if (genreText) detailText += "<br>分类：" + genreText;
    if (status) detailText += "<br>状态：" + status;
    if (updateTime) detailText += "<br>更新：" + updateTime;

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
