load("config.js");
function execute(query, page) {
    query = query || "";
    page = page || "1";

    var url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        var base = normalizeUrl(query);
        url = base + (parseInt(page) > 1 ? "/" + page : "");
    } else {
        url = BASE_URL + "/search/?keyword=" + encodeURIComponent(query) + "&page=" + page;
    }

    var response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html();

    var items = [];

    var gridItems = doc.select("#hotcontent .l .item");
    if (gridItems.size() > 0) {
        gridItems.forEach(function (el) {
            var linkEl = el.select(".image a").first();
            var imgEl = el.select(".image img").first();
            var nameEl = el.select("dl dt a").first();
            var descEl = el.select("dl dd").first();
            var authorEl = el.select("dl .btm").first();
            items.push({
                name: nameEl ? nameEl.text() : "",
                cover: imgEl ? normalizeUrl(imgEl.attr("data-original") || imgEl.attr("src") || "") : "",
                link: linkEl ? normalizeUrl(linkEl.attr("href")) : "",
                description: descEl ? descEl.text() : "",
                tag: authorEl ? authorEl.text() : ""
            });
        });
    }

    var listItems = doc.select("#newscontent .l ul li, #newscontent .r ul li, #hotcontent .r ul li");
    if (items.length === 0 && listItems.size() > 0) {
        listItems.forEach(function (el) {
            var nameA = el.select(".s2 a").first();
            var authorSpan = el.select(".s5").first();
            if (nameA) {
                items.push({
                    name: nameA.attr("title") || nameA.text(),
                    cover: "",
                    link: normalizeUrl(nameA.attr("href")),
                    description: "",
                    tag: authorSpan ? authorSpan.text() : ""
                });
            }
        });
    }

    var searchItems = doc.select("#list dl a[rel=chapter], .box_con .item, #content_1 .item, .novelslist2 li, .result-item");
    if (items.length === 0 && searchItems.size() > 0) {
        searchItems.forEach(function (el) {
            var aEl = el.select("a").first();
            if (!aEl) aEl = el;
            var imgEl = el.select("img").first();
            items.push({
                name: aEl.attr("title") || aEl.text(),
                cover: imgEl ? normalizeUrl(imgEl.attr("data-original") || imgEl.attr("src") || "") : "",
                link: normalizeUrl(aEl.attr("href")),
                description: "",
                tag: ""
            });
        });
    }

    var hasNext = false;
    var nextLink = doc.select("a.index-container-btn[href*=/cs/]").first();
    if (nextLink && nextLink.text().indexOf("下一頁") !== -1) {
        hasNext = true;
    }
    var nextPageA = doc.select(".pagination a.next, a[rel=next]").first();
    if (nextPageA) {
        hasNext = true;
    }

    return Response.success(items, hasNext ? String(parseInt(page) + 1) : "");
}
