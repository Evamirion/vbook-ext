load("config.js");
function execute(url) {
    url = normalizeUrl(url);
    var response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html();

    var chapters = [];
    doc.select("#content_1 a[rel=chapter]").forEach(function (el) {
        var href = el.attr("href");
        var dd = el.select("dd").first();
        var chName = dd ? dd.text() : el.text();
        if (href) {
            chapters.push({
                name: chName,
                url: normalizeUrl(href),
                description: "",
                lock: false,
                pay: false
            });
        }
    });

    return Response.success(chapters);
}
