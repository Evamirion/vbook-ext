function execute(url, page) {
    var BASE_URL = "https://18xsb.com";

    function buildCover(bookHref) {
        var m = /\/book\/(\d+)\/?/.exec(bookHref);
        if (!m) return "";
        var id = m[1];
        var prefix = Math.floor(parseInt(id, 10) / 1000);
        return "https://img.h86.net/files/article/image/" + prefix + "/" + id + "/" + id + "s.jpg";
    }

    var target = page ? page : url;
    var hash = "";
    var hashIdx = target.indexOf("#");
    if (hashIdx !== -1) {
        hash = target.substring(hashIdx);
        target = target.substring(0, hashIdx);
    }

    if (target.indexOf("http") !== 0) {
        target = BASE_URL + (target.indexOf("/") === 0 ? target : "/" + target);
    }

    var response = fetch(target);
    if (!response || !response.ok) return null;

    var doc = response.html();
    var data = [];

    if (hash === "#fengtui") {
        var ftItems = doc.select("#fengtui .item");
        for (var i = 0; i < ftItems.size(); i++) {
            var el = ftItems.get(i);
            var a = el.select("dt a").first();
            if (!a) continue;
            var href = a.attr("href");
            var cover = el.select(".image img").attr("src");
            if (!cover) cover = buildCover(href);
            var author = el.select("dt span").text().trim();
            data.push({
                name: a.text().trim(),
                link: href,
                cover: cover,
                description: author,
                host: BASE_URL
            });
        }
        return Response.success(data);
    }

    if (hash === "#gengxin") {
        var gxItems = doc.select("#gengxin ul li");
        for (var j = 0; j < gxItems.size(); j++) {
            var gEl = gxItems.get(j);
            var gLink = gEl.select(".s2 a").first();
            if (!gLink) continue;
            var gHref = gLink.attr("href");
            var gAuthor = gEl.select(".s4").text().trim();
            var gChap = gEl.select(".s3 a").text().trim();
            data.push({
                name: gLink.text().trim(),
                link: gHref,
                cover: buildCover(gHref),
                description: gAuthor + (gChap ? " · " + gChap : ""),
                host: BASE_URL
            });
        }
        return Response.success(data);
    }

    if (hash === "#zuixin" || hash === "#fengyou") {
        var listItems = doc.select(hash + " ul li");
        for (var k = 0; k < listItems.size(); k++) {
            var lEl = listItems.get(k);
            var lLink = lEl.select("a").first();
            if (!lLink) continue;
            var lHref = lLink.attr("href");
            var lAuthor = lEl.select("span").text().trim();
            data.push({
                name: lLink.text().trim(),
                link: lHref,
                cover: buildCover(lHref),
                description: lAuthor,
                host: BASE_URL
            });
        }
        return Response.success(data);
    }

    var boxes = doc.select(".bookbox");
    for (var m = 0; m < boxes.size(); m++) {
        var box = boxes.get(m);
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
