function execute(url) {
    var BASE_URL = "https://18xsb.com";
    var target = url.indexOf("http") === 0 ? url : BASE_URL + (url.indexOf("/") === 0 ? url : "/" + url);
    target = target.replace(/\/+$/, "") + "/";

    var response = fetch(target);
    if (!response || !response.ok) return null;

    var doc = response.html();
    var items = doc.select("#list-chapterAll dd a");
    var list = [];

    for (var i = 0; i < items.size(); i++) {
        var el = items.get(i);
        list.push({
            name: el.text().trim(),
            url: el.attr("href"),
            host: BASE_URL
        });
    }

    return Response.success(list);
}
