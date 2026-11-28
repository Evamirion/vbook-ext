load("config.js");
function execute(url) {
    url = normalizeUrl(url);
    var bookPath = url.replace(/\/$/, "");
    var tocUrl = bookPath + "/cs/1";
    var response = fetch(tocUrl);
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html();

    var pages = [];
    var options = doc.select("select#indexselect option");
    if (options.size() > 0) {
        options.forEach(function (opt) {
            var val = opt.attr("value");
            if (val) {
                pages.push(normalizeUrl(val));
            }
        });
    }

    if (pages.length === 0) {
        pages.push(tocUrl);
    }

    return Response.success(pages);
}
