load("config.js");

function execute(url) {
    var baseNovel = resolveUrl(url).split("#")[0].split("?")[0].replace(/\/+$/, "");
    var m = baseNovel.match(/^(https?:\/\/[^\/]+\/novel\/[^\/]+)/i);
    if (m) baseNovel = m[1];

    var doc = fetchDoc(baseNovel);
    if (!doc) return null;

    var maxPage = 1;
    var pgLinks = doc.select(".pagination a, a[href*='?page=']");
    for (var i = 0; i < pgLinks.size(); i++) {
        var href = pgLinks.get(i).attr("href");
        if (href) {
            var pm = String(href).match(/[?&]page=(\d+)/);
            if (pm) {
                var num = parseInt(pm[1], 10);
                if (num > maxPage) maxPage = num;
            }
        }
    }

    var pages = [];
    for (var p = maxPage; p >= 2; p--) {
        pages.push(baseNovel + "?page=" + p);
    }
    pages.push(baseNovel);
    return Response.success(pages);
}
