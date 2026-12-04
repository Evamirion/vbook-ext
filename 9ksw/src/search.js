function execute(key, page) {
    var BASE_URL = "https://9ksw.com";
    var target = page
        ? page
        : BASE_URL + "/e/search/index.php?keyboard=" + encodeURIComponent(key) + "&show=title,writer,byr&searchget=1";

    if (target.indexOf("http") !== 0) {
        target = BASE_URL + (target.indexOf("/") === 0 ? target : "/" + target);
    }

    var response = fetch(target);
    if (!response.ok) return null;

    var doc = response.html();
    var data = [];
    var items = doc.select(".home-truyendecu");

    for (var i = 0; i < items.size(); i++) {
        var el = items.get(i);
        var linkEl = el.select(".caption a[itemprop=url]").first();
        if (!linkEl) linkEl = el.select(".each_truyen a").first();
        if (!linkEl) continue;

        var name = el.select("h3[itemprop=name]").text().trim();
        if (!name) name = linkEl.attr("title").trim();

        var cover = el.select(".each_truyen img").attr("src");
        if (cover && cover.indexOf("http") !== 0) {
            cover = BASE_URL + (cover.indexOf("/") === 0 ? cover : "/" + cover);
        }

        var author = el.select(".caption .chuyen-muc a").text().trim();
        var latestChap = el.select(".caption .tt-status a").text().trim();
        var desc = author;
        if (latestChap) {
            desc = desc ? (desc + " · " + latestChap) : latestChap;
        }

        data.push({
            name: name,
            link: linkEl.attr("href"),
            cover: cover,
            description: desc,
            host: BASE_URL
        });
    }

    var next = "";
    var nextEl = doc.select("ul.pagination li a:contains(Next)").first();
    if (!nextEl) nextEl = doc.select("ul.pagination li a:contains(下一页)").first();
    if (nextEl) {
        next = nextEl.attr("href");
        if (next && next.indexOf("http") !== 0) {
            next = BASE_URL + (next.indexOf("/") === 0 ? next : "/" + next);
        }
    }

    return Response.success(data, next);
}
