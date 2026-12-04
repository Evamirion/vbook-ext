function execute(url) {
    var BASE_URL = "https://18xsb.com";
    var target = url.indexOf("http") === 0 ? url : BASE_URL + (url.indexOf("/") === 0 ? url : "/" + url);

    var fullContent = "";
    var safety = 0;

    while (target && safety < 20) {
        safety++;
        var response = fetch(target);
        if (!response || !response.ok) break;

        var doc = response.html();
        var contentEl = doc.select("#rtext").first();
        if (!contentEl) break;

        contentEl.select("script, a").remove();
        var htm = contentEl.html();
        htm = htm.replace(/(?:永久地址|导航地址|更多精彩小说地址|收藏永久地址|最新地址|有声小说地址|AV视频地址)[^<\n]*/g, "");
        fullContent += htm;

        var nextEl = doc.select("#linkNext").first();
        if (nextEl && nextEl.text().indexOf("下一页") !== -1) {
            var nextHref = nextEl.attr("href");
            if (nextHref && nextHref.indexOf("javascript") === -1) {
                target = nextHref.indexOf("http") === 0 ? nextHref : BASE_URL + (nextHref.indexOf("/") === 0 ? nextHref : "/" + nextHref);
            } else {
                target = "";
            }
        } else {
            target = "";
        }
    }

    if (!fullContent) return null;
    return Response.success(fullContent);
}
