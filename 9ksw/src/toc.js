function execute(url) {
    var BASE_URL = "https://9ksw.com";
    var target = url.indexOf("http") === 0 ? url : BASE_URL + (url.indexOf("/") === 0 ? url : "/" + url);
    target = target.replace(/\/+$/, "") + "/";

    var doc = null;
    var response = fetch(target);
    if (response && response.ok) {
        doc = response.html();
    }

    var items = doc ? doc.select("#list-chapter ul.list-chapter li a") : null;
    if (!items || items.size() === 0) {
        var browser = Engine.newBrowser();
        var bDoc = browser.launch(target, 20000);
        if (bDoc) doc = bDoc;
        browser.close();
        items = doc ? doc.select("#list-chapter ul.list-chapter li a") : null;
    }

    if (!items) return null;

    var list = [];
    for (var i = 0; i < items.size(); i++) {
        var el = items.get(i);
        var chapName = el.select(".chapter-text").text().trim();
        if (!chapName) chapName = el.text().trim();

        list.push({
            name: chapName,
            url: el.attr("href"),
            host: BASE_URL
        });
    }

    return Response.success(list);
}
