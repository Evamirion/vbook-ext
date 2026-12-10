load("config.js");

function extractNovelCards(doc) {
    var data = [];
    var seen = {};

    // 1. Ưu tiên cấu trúc chuẩn #home .col_home (lấy đầy đủ tên, bìa data-src, chương mới nhất)
    var cards = doc.select("#home .col_home, .col_home");
    for (var i = 0; i < cards.size(); i++) {
        var card = cards.get(i);
        var titleA = card.select("h4 a").first() || card.select("a[href*='/novel/']").first();
        if (!titleA) continue;
        var href = titleA.attr("href");
        if (!href) continue;
        var clean = resolveUrl(href).split("#")[0].split("?")[0].replace(/\/+$/, "");
        if (!/\/novel\/[^\/]+$/.test(clean) || seen[clean]) continue;

        var title = titleA.attr("title") || titleA.text().trim();
        if (!title) continue;

        var cover = "";
        var img = card.select("img").first();
        if (img) {
            cover = img.attr("data-src") || img.attr("data-lazy-src") || img.attr("src") || "";
            if (cover && cover.indexOf("data:image") !== 0) {
                cover = resolveUrl(cover);
            } else {
                cover = "";
            }
        }

        var chA = card.select(".home_chapters a").first();
        var chTime = card.select(".home_chapters span").first();
        var desc = "";
        if (chA) desc = chA.text().trim();
        if (chTime && chTime.text().trim()) {
            desc = desc ? (desc + " • " + chTime.text().trim()) : chTime.text().trim();
        }

        seen[clean] = true;
        data.push({
            name: title,
            link: clean,
            cover: cover,
            description: desc,
            host: BASE_URL
        });
    }

    if (data.length > 0) return data;

    // 2. Fallback cho trang /novels-list hoặc trang danh mục khác
    var links = doc.select("a[href*='/novel/']");
    for (var j = 0; j < links.size(); j++) {
        var a = links.get(j);
        var lhref = a.attr("href");
        if (!lhref) continue;
        var lclean = resolveUrl(lhref).split("#")[0].split("?")[0].replace(/\/+$/, "");
        if (!/\/novel\/[^\/]+$/.test(lclean) || seen[lclean]) continue;

        var parent = a.parent();
        var ltitle = a.attr("title") || "";
        if (!ltitle) {
            var imgInA = a.select("img").first();
            if (imgInA) ltitle = imgInA.attr("alt") || "";
        }
        if (!ltitle) ltitle = a.text().trim();
        if (!ltitle && parent) {
            var h = parent.select("h1, h2, h3, h4, h5, .title, .novel-title").first();
            if (h) ltitle = h.text().trim();
        }
        if (!ltitle) continue;

        var lcover = "";
        var limg = a.select("img").first() || (parent ? parent.select("img").first() : null);
        if (limg) {
            lcover = limg.attr("data-src") || limg.attr("data-lazy-src") || limg.attr("src") || "";
            if (lcover && lcover.indexOf("data:image") !== 0) {
                lcover = resolveUrl(lcover);
            } else {
                lcover = "";
            }
        }

        seen[lclean] = true;
        data.push({
            name: ltitle,
            link: lclean,
            cover: lcover,
            description: "",
            host: BASE_URL
        });
    }
    return data;
}

function execute(url, page) {
    if (!page) page = "1";
    var sep = url.indexOf("?") !== -1 ? "&" : "?";
    var target = url + (page === "1" ? "" : (sep + "page=" + page));
    var doc = fetchDoc(target);
    if (!doc && url !== "/") {
        doc = fetchDoc("/");
    }
    if (!doc) {
        return Response.error("Không tải được trang (Cloudflare). Hãy bấm 'Source page', xác minh rồi bấm 'Reload'.");
    }

    var data = extractNovelCards(doc);
    var next = "";
    var cur = parseInt(page, 10) || 1;
    var pgLinks = doc.select(".pagination a, a[href*='?page=']");
    for (var i = 0; i < pgLinks.size(); i++) {
        var pm = String(pgLinks.get(i).attr("href") || "").match(/[?&]page=(\d+)/);
        if (pm && parseInt(pm[1], 10) === cur + 1) {
            next = String(cur + 1);
            break;
        }
    }
    return Response.success(data, next);
}
