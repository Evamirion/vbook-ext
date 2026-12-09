var BASE_URL = "https://www.bxsk.net";
try {
    if (typeof DOMAIN !== "undefined" && DOMAIN) {
        BASE_URL = String(DOMAIN).trim().replace(/\/+$/, "");
    }
} catch (e) {
}

function absUrl(path) {
    if (!path) return "";
    path = String(path).trim();
    if (path.indexOf("//") === 0) return "https:" + path;
    if (path.charAt(0) === "/") return BASE_URL + path;
    if (/^https?:\/\//i.test(path)) return path;
    return BASE_URL + "/" + path;
}

function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).trim();
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

function fetchDoc(url) {
    var response = fetch(absUrl(url), {
        headers: {
            "User-Agent": "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
            "Referer": BASE_URL + "/"
        }
    });
    if (!response.ok) return null;
    return response.html();
}

function parseBookList(doc) {
    var items = [];
    var seen = {};
    var cards = doc.select(".home-truyendecu");
    for (var i = 0; i < cards.size(); i++) {
        var el = cards.get(i);
        var linkEl = el.select(".caption a[href]").first();
        if (!linkEl) linkEl = el.select(".each_truyen a[href]").first();
        if (!linkEl) continue;

        var href = linkEl.attr("href");
        if (!href || seen[href]) continue;
        seen[href] = true;

        var name = el.select(".caption h3").text().trim();
        if (!name) name = linkEl.attr("title").trim();

        var imgEl = el.select(".each_truyen img").first();
        var cover = "";
        if (imgEl) {
            cover = imgEl.attr("data-src") || imgEl.attr("src") || "";
            if (cover) cover = absUrl(cover);
        }

        var author = el.select(".caption .chuyen-muc a").text().trim();
        var status = el.select(".thumb-inside-item .hoan-thanh-mau").text().trim();
        var latest = el.select(".caption .tt-status a").text().trim();

        var descParts = [];
        if (author) descParts.push(author);
        if (status) descParts.push(status);
        if (latest) descParts.push(latest);

        items.push({
            name: name,
            link: absUrl(href),
            cover: cover,
            description: descParts.join(" · "),
            host: BASE_URL
        });
    }

    var next = "";
    var pageLinks = doc.select(".pagination a[href]");
    for (var j = 0; j < pageLinks.size(); j++) {
        var a = pageLinks.get(j);
        var txt = a.text().trim();
        if (txt === "Next" || txt === "下一页" || txt === ">") {
            var nextHref = a.attr("href");
            if (nextHref && nextHref !== "#") {
                next = nextHref;
            }
            break;
        }
    }

    return Response.success(items, next);
}
