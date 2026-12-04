function execute(url) {
    var BASE_URL = "https://m.niepo.net";
    var target = url.indexOf("http") === 0 ? url : BASE_URL + (url.indexOf("/") === 0 ? url : "/" + url);

    var fullContent = "";
    var safety = 0;

    while (target && safety < 20) {
        safety++;
        var response = fetch(target);
        if (!response || !response.ok) break;

        var doc = response.html();
        var contentEl = doc.select(".main > .content").first();
        if (!contentEl) contentEl = doc.select("div.content").first();
        if (!contentEl) break;

        contentEl.select("script, b").remove();
        var htm = contentEl.html();
        htm = htm.replace(/<p>\s*”\s*<\/p>/g, "");
        fullContent += htm;

        var nextEl = doc.select("#pb_next").first();
        if (nextEl && (nextEl.text().indexOf("下页") !== -1 || nextEl.text().indexOf("下一页") !== -1)) {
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
