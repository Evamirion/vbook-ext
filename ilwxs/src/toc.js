load('config.js');

function resolveUrl(href, pageUrl) {
    if (!href) return "";
    href = String(href).trim();
    if (href.indexOf("http://") === 0 || href.indexOf("https://") === 0) {
        return href;
    }
    if (href.charAt(0) === "/") {
        return base_url.replace(/\/+$/, "") + href;
    }
    var base = String(pageUrl || base_url).replace(/[^/]+$/, "");
    return base + href;
}

function extractChaptersFromDoc(doc, pageUrl) {
    var data = [];
    var dl = doc.select("div#list dl").first();
    var dlHtml = dl ? String(dl.html() || "") : "";

    // Nếu có từ 2 thẻ <dt> trở lên: bỏ qua khối <dt> đầu tiên ("最新章节"), chỉ lấy từ <dt> thứ 2 ("正文") trở đi
    var dtParts = dlHtml.split(/<dt\b[^>]*>/i);
    if (dtParts.length >= 3) {
        var bodyHtml = dtParts.slice(2).join("");
        var bodyDoc = Html.parse("<dl>" + bodyHtml + "</dl>");
        var links = bodyDoc.select("dd a");
        for (var i = 0; i < links.size(); i++) {
            var a = links.get(i);
            var href = a.attr("href");
            if (href) {
                data.push({
                    name: a.text(),
                    url: resolveUrl(href, pageUrl),
                    host: base_url
                });
            }
        }
    }

    // Fallback nếu trang chỉ có 0 hoặc 1 thẻ <dt>: lọc bỏ các chương mới nhất bị lặp ở đầu danh sách
    if (data.length === 0) {
        var allLinks = doc.select("div#list dl dd a");
        var allItems = [];
        for (var j = 0; j < allLinks.size(); j++) {
            var linkEl = allLinks.get(j);
            var h = linkEl.attr("href");
            if (h) {
                allItems.push({
                    name: linkEl.text(),
                    url: resolveUrl(h, pageUrl),
                    host: base_url
                });
            }
        }

        if (allItems.length > 1) {
            // Tìm vị trí đầu tiên không còn trùng với phần đuôi
            var seenTail = {};
            var maxPrefixCheck = Math.min(20, Math.floor(allItems.length / 2));
            for (var t = maxPrefixCheck; t < allItems.length; t++) {
                seenTail[allItems[t].url] = true;
            }
            var skipPrefix = 0;
            while (skipPrefix < maxPrefixCheck && seenTail[allItems[skipPrefix].url]) {
                skipPrefix++;
            }
            for (var k = skipPrefix; k < allItems.length; k++) {
                data.push(allItems[k]);
            }
        } else {
            data = allItems;
        }
    }

    return data;
}

function execute(url) {
    var response = fetch(url);
    if (!response || !response.ok) return null;
    var doc = response.html("utf-8");
    var data = extractChaptersFromDoc(doc, url);

    // Nếu url là trang giới thiệu (/info-<id>.html) chưa có #list, thử lấy og:novel:read_url hoặc đổi sang /shu/<id>/
    if (data.length === 0) {
        var readUrl = String(doc.select("meta[property=og:novel:read_url]").attr("content") || "").trim();
        if (!readUrl) {
            var m = String(url).match(/\/info-(\d+)\.html/i);
            if (m) {
                readUrl = base_url.replace(/\/+$/, "") + "/shu/" + m[1] + "/";
            }
        }
        if (readUrl && readUrl !== url) {
            var resp2 = fetch(readUrl);
            if (resp2 && resp2.ok) {
                var doc2 = resp2.html("utf-8");
                data = extractChaptersFromDoc(doc2, readUrl);
            }
        }
    }

    return Response.success(data);
}
