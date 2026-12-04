function execute(url) {
    var BASE_URL = "https://m.niepo.net";
    var target = url.indexOf("http") === 0 ? url : BASE_URL + (url.indexOf("/") === 0 ? url : "/" + url);
    target = target.replace(/\/+$/, "") + "/";

    var response = fetch(target);
    if (!response || !response.ok) return null;

    var doc = response.html();
    var list = [];

    function extractChapters(pageDoc) {
        var lists = pageDoc.select("ul.vlist");
        var chapListEl = null;
        if (lists.size() >= 2 && pageDoc.select(".title:contains(最新章节)").size() > 0) {
            chapListEl = lists.get(1);
        } else {
            chapListEl = lists.first();
        }
        if (!chapListEl) return;

        var items = chapListEl.select("li:not(.now) a");
        for (var i = 0; i < items.size(); i++) {
            var el = items.get(i);
            list.push({
                name: el.text().trim(),
                url: el.attr("href"),
                host: BASE_URL
            });
        }
    }

    extractChapters(doc);

    var moreEl = doc.select("li.now a").first();
    if (!moreEl) moreEl = doc.select(".action a:contains(章节目录)").first();

    if (moreEl) {
        var page1Url = moreEl.attr("href");
        if (page1Url.indexOf("http") !== 0) {
            page1Url = BASE_URL + (page1Url.indexOf("/") === 0 ? page1Url : "/" + page1Url);
        }
        var p1Res = fetch(page1Url);
        if (p1Res && p1Res.ok) {
            var p1Doc = p1Res.html();
            extractChapters(p1Doc);

            var options = p1Doc.select(".page_num select option");
            for (var k = 0; k < options.size(); k++) {
                var optUrl = options.get(k).attr("value");
                if (!optUrl) continue;
                var fullOptUrl = optUrl.indexOf("http") === 0 ? optUrl : BASE_URL + (optUrl.indexOf("/") === 0 ? optUrl : "/" + optUrl);
                if (fullOptUrl === target || fullOptUrl === page1Url) continue;

                var pRes = fetch(fullOptUrl);
                if (pRes && pRes.ok) {
                    extractChapters(pRes.html());
                }
            }
        }
    }

    return Response.success(list);
}
