function execute(key, page) {
    var BASE_URL = "https://m.niepo.net";
    var response;

    if (page) {
        var target = page.indexOf("http") === 0 ? page : BASE_URL + (page.indexOf("/") === 0 ? page : "/" + page);
        response = fetch(target);
    } else {
        response = fetch(BASE_URL + "/search.html", {
            method: "POST",
            body: {
                s: key,
                type: "submit"
            }
        });
    }

    if (!response || !response.ok) return null;

    var doc = response.html();
    var data = [];
    var items = doc.select("ul.list li");

    for (var i = 0; i < items.size(); i++) {
        var el = items.get(i);
        var linkEl = el.select(".bookname a").first();
        if (!linkEl) continue;

        var href = linkEl.attr("href");
        var cover = el.select("img").attr("src");
        if (cover && cover.indexOf("http") !== 0) {
            cover = BASE_URL + (cover.indexOf("/") === 0 ? cover : "/" + cover);
        }

        var author = el.select(".data a.layui-bg-cyan").text().trim();
        var intro = el.select(".intro").text().trim();
        var desc = author;
        if (intro) {
            desc = desc ? (desc + " · " + intro) : intro;
        }

        data.push({
            name: linkEl.text().trim(),
            link: href,
            cover: cover,
            description: desc,
            host: BASE_URL
        });
    }

    var next = "";
    var nextEl = doc.select(".pagelist a:contains(下一页)").first();
    if (nextEl) {
        var nextHref = nextEl.attr("href");
        if (nextHref && nextHref.indexOf("javascript") === -1) {
            next = nextHref.indexOf("http") === 0 ? nextHref : BASE_URL + (nextHref.indexOf("/") === 0 ? nextHref : "/" + nextHref);
        }
    }

    return Response.success(data, next);
}
