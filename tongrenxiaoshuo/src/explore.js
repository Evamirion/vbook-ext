load("config.js");
function execute() {
    var response = fetch(BASE_URL);
    if (!response.ok) return Response.error("HTTP " + response.status);
    var doc = response.html();

    var weeklyItems = [];
    doc.select("#hotcontent .l .item").forEach(function (el) {
        var linkEl = el.select(".image a").first();
        var imgEl = el.select(".image img").first();
        var nameEl = el.select("dl dt a").first();
        var descEl = el.select("dl dd").first();
        var authorEl = el.select("dl .btm").first();
        weeklyItems.push({
            name: nameEl ? nameEl.text() : "",
            cover: imgEl ? normalizeUrl(imgEl.attr("data-original") || imgEl.attr("src") || "") : "",
            link: linkEl ? normalizeUrl(linkEl.attr("href")) : "",
            description: descEl ? descEl.text() : "",
            tag: authorEl ? authorEl.text() : ""
        });
    });

    var rankItems = [];
    doc.select("#hotcontent .r ul li").forEach(function (el) {
        var nameA = el.select(".s2 a").first();
        var authorSpan = el.select(".s5").first();
        if (nameA) {
            rankItems.push({
                name: nameA.attr("title") || nameA.text(),
                cover: "",
                link: normalizeUrl(nameA.attr("href")),
                description: "",
                tag: authorSpan ? authorSpan.text() : ""
            });
        }
    });

    var latestItems = [];
    doc.select("#newscontent .l ul li").forEach(function (el) {
        var nameA = el.select(".s2 a").first();
        var authorSpan = el.select(".s4").first();
        var dateSpan = el.select(".s5").first();
        if (nameA) {
            latestItems.push({
                name: nameA.attr("title") || nameA.text(),
                cover: "",
                link: normalizeUrl(nameA.attr("href")),
                description: dateSpan ? dateSpan.text() : "",
                tag: authorSpan ? authorSpan.text() : ""
            });
        }
    });

    var newItems = [];
    doc.select("#newscontent .r ul li").forEach(function (el) {
        var nameA = el.select(".s2 a").first();
        var authorSpan = el.select(".s5").first();
        if (nameA) {
            newItems.push({
                name: nameA.attr("title") || nameA.text(),
                cover: "",
                link: normalizeUrl(nameA.attr("href")),
                description: "",
                tag: authorSpan ? authorSpan.text() : ""
            });
        }
    });

    return Response.success([
        {
            id: "weekly",
            type: "grid",
            title: "小說周排行榜",
            subtitle: "Weekly Ranking",
            items: weeklyItems
        },
        {
            id: "ranking",
            type: "ranking",
            title: "小說總排行榜",
            items: rankItems,
            more: { type: "list", name: "總排行榜", script: "search.js", input: "/top/total" }
        },
        {
            id: "latest",
            type: "list",
            title: "最近更新小說",
            items: latestItems
        },
        {
            id: "newest",
            type: "list",
            title: "最新上架小說",
            items: newItems
        }
    ]);
}
