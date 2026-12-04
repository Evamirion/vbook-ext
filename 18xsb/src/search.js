function execute(key, page) {
    var BASE_URL = "https://18xsb.com";

    function buildCover(bookHref) {
        var m = /\/book\/(\d+)\/?/.exec(bookHref);
        if (!m) return "";
        var id = m[1];
        var prefix = Math.floor(parseInt(id, 10) / 1000);
        return "https://img.h86.net/files/article/image/" + prefix + "/" + id + "/" + id + "s.jpg";
    }

    var response;
    if (page) {
        var target = page.indexOf("http") === 0 ? page : BASE_URL + (page.indexOf("/") === 0 ? page : "/" + page);
        response = fetch(target);
    } else {
        response = fetch(BASE_URL + "/search/", {
            method: "POST",
            body: {
                searchkey: key,
                action: "login",
                searchtype: "all"
            }
        });
    }

    if (!response || !response.ok) return null;

    var doc = response.html();
    var data = [];
    var boxes = doc.select(".bookbox");

    for (var i = 0; i < boxes.size(); i++) {
        var box = boxes.get(i);
        var bLink = box.select(".bookname a").first();
        if (!bLink) continue;
        var bHref = bLink.attr("href");
        var bAuthor = box.select(".bookinfo .author").first() ? box.select(".bookinfo .author").first().text().replace("作者：", "").trim() : "";
        var bChap = box.select(".bookinfo .cat a").text().trim();
        var bDesc = bAuthor + (bChap ? " · " + bChap : "");
        data.push({
            name: bLink.text().trim(),
            link: bHref,
            cover: buildCover(bHref),
            description: bDesc,
            host: BASE_URL
        });
    }

    var next = "";
    var nextEl = doc.select(".pages a:contains(>>)").first();
    if (!nextEl) nextEl = doc.select(".pages strong + a").first();
    if (nextEl) {
        var nextHref = nextEl.attr("href");
        if (nextHref && nextHref.indexOf("javascript") === -1) {
            next = nextHref.indexOf("http") === 0 ? nextHref : BASE_URL + (nextHref.indexOf("/") === 0 ? nextHref : "/" + nextHref);
        }
    }

    return Response.success(data, next);
}
