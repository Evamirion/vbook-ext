function execute(url) {
    var BASE_URL = "https://9ksw.com";
    var target = url.indexOf("http") === 0 ? url : BASE_URL + (url.indexOf("/") === 0 ? url : "/" + url);
    target = target.replace(/\/+$/, "") + "/";

    var doc = null;
    var errMsg = "";

    try {
        var response = fetch(target);
        if (response && response.ok) {
            doc = response.html();
        } else if (response) {
            errMsg = "HTTP " + response.status;
        }
    } catch (e) {
        errMsg = "" + e;
    }

    var checkName = doc ? doc.select("h3.title, .single_title").first() : null;
    if (!checkName) {
        try {
            var browser = Engine.newBrowser();
            var bDoc = browser.launch(target, 20000);
            if (bDoc) doc = bDoc;
            browser.close();
        } catch (e2) {
            errMsg += " | Browser: " + e2;
        }
    }

    if (!doc) {
        return Response.error("Khong tai duoc trang: " + errMsg);
    }

    var name = doc.select("h3.title").text().trim();
    if (!name) name = doc.select(".single_title").text().trim();
    if (!name) name = doc.select("meta[property='og:novel:book_name']").attr("content").trim();
    if (!name) {
        var pageTitle = doc.select("title").text().trim();
        return Response.error("Khong thay ten | URL=" + target + " | Title=" + pageTitle);
    }

    var cover = doc.select(".book img").attr("src");
    if (!cover) cover = doc.select("meta[property='og:image']").attr("content").trim();
    if (cover && cover.indexOf("http") !== 0) {
        cover = BASE_URL + (cover.indexOf("/") === 0 ? cover : "/" + cover);
    }

    var author = doc.select(".info a[itemprop=author]").text().trim();
    if (!author) author = doc.select("meta[property='og:novel:author']").attr("content").trim();

    var descEl = doc.select(".desc-text").first();
    var description = "";
    if (descEl) {
        descEl.select(".short-content").remove();
        description = descEl.html();
    } else {
        description = doc.select("meta[name=description]").attr("content");
    }

    var status = doc.select(".info .info-chitiet .text-primary").text().trim();
    if (!status) status = doc.select("meta[property='og:novel:status']").attr("content").trim();
    var ongoing = status.indexOf("已完结") === -1 && status.indexOf("完结") === -1;

    var detailText = "作者：" + author;
    var genreText = doc.select(".info a[itemprop=genre]").text().trim();
    if (genreText) detailText += "<br>分类：" + genreText;
    if (status) detailText += "<br>状态：" + status;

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
