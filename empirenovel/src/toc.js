load("config.js");

function extractPageChapters(doc, baseNovel) {
    var items = [];
    var links = doc.select("a.chapter_link");
    if (links.size() === 0) {
        var pathMatch = baseNovel.match(/https?:\/\/[^\/]+(\/novel\/[^\/?#]+)/i);
        if (pathMatch) {
            links = doc.select("a[href*='" + pathMatch[1] + "/']");
        }
    }
    for (var i = 0; i < links.size(); i++) {
        var link = links.get(i);
        var href = link.attr("href");
        if (!href || href.indexOf("?page=") !== -1) continue;
        var fullUrl = resolveUrl(href);
        link.select(".small, small, time, .date, .chapter-date").remove();
        var title = link.text().replace(/\s+/g, " ").trim();
        items.push({
            name: title || ("Chapter " + (i + 1)),
            url: fullUrl,
            host: BASE_URL
        });
    }
    items.reverse();
    return items;
}

function execute(url) {
    var baseNovel = resolveUrl(url).split("#")[0].split("?")[0].replace(/\/+$/, "");
    var m = baseNovel.match(/^(https?:\/\/[^\/]+\/novel\/[^\/]+)/i);
    if (m) baseNovel = m[1];

    var doc = fetchDoc(baseNovel);
    if (!doc) return Response.error("Không tải được mục lục (Cloudflare).");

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

    // Kiểm tra xem các chương có URL đánh số tuần tự /novel/slug/1..N không
    var chapLinks = doc.select("a.chapter_link");
    var maxNum = 0;
    var seqCount = 0;
    for (var j = 0; j < chapLinks.size(); j++) {
        var chHref = String(chapLinks.get(j).attr("href") || "").split("#")[0].split("?")[0].replace(/\/+$/, "");
        var cm = chHref.match(/\/novel\/[^\/]+\/(\d+)$/i);
        if (cm) {
            seqCount++;
            var n = parseInt(cm[1], 10);
            if (n > maxNum) maxNum = n;
        }
    }

    // Nếu nhiều trang và đánh số tuần tự, trả về toàn bộ 1..maxNum ngay lập tức trong 1 lần gọi
    if (maxPage > 1 && seqCount >= 5 && seqCount === chapLinks.size() && maxNum >= 10) {
        var allSeq = [];
        for (var c = 1; c <= maxNum; c++) {
            allSeq.push({
                name: "Chapter " + c,
                url: baseNovel + "/" + c,
                host: BASE_URL
            });
        }
        return Response.success(allSeq);
    }

    // Trường hợp 1 trang hoặc không đánh số tuần tự
    var allItems = [];
    var seen = {};
    for (var p = maxPage; p >= 2; p--) {
        var pDoc = fetchDoc(baseNovel + "?page=" + p);
        if (pDoc) {
            var pItems = extractPageChapters(pDoc, baseNovel);
            for (var k = 0; k < pItems.length; k++) {
                if (!seen[pItems[k].url]) {
                    seen[pItems[k].url] = true;
                    allItems.push(pItems[k]);
                }
            }
        }
    }
    var firstItems = extractPageChapters(doc, baseNovel);
    for (var q = 0; q < firstItems.length; q++) {
        if (!seen[firstItems[q].url]) {
            seen[firstItems[q].url] = true;
            allItems.push(firstItems[q]);
        }
    }

    return Response.success(allItems);
}
