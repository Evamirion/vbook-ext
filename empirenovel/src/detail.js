load("config.js");

function detailPair(doc, labelLower) {
    var rows = doc.select(".show_details .d-flex.justify-content-between, .d-flex.justify-content-between");
    for (var i = 0; i < rows.size(); i++) {
        var row = rows.get(i);
        var span = row.select("span").first();
        if (!span) continue;
        var val = span.text().trim();
        var full = row.text().trim();
        var label = full.substring(0, Math.max(0, full.length - val.length)).toLowerCase();
        if (label.indexOf(labelLower) !== -1) {
            return val;
        }
    }
    return "";
}

function execute(url) {
    var bookUrl = resolveUrl(url).split("#")[0].split("?")[0].replace(/\/+$/, "");
    var m = bookUrl.match(/^(https?:\/\/[^\/]+\/novel\/[^\/]+)/i);
    if (m) bookUrl = m[1];

    var doc = fetchDoc(bookUrl);
    if (!doc) return null;

    var titleEl = doc.select("h1:not(.show_title)").first() || doc.select("h1").first();
    var name = titleEl ? titleEl.text().trim() : "";
    if (!name) {
        var ogTitle = doc.select("meta[property='og:title']").first();
        if (ogTitle) name = ogTitle.attr("content").replace(/\s*[-|]\s*Empire\s*Novel.*$/i, "").trim();
    }

    var coverImg = "";
    var coverEl = doc.select("div.cover img, img[src*='/uploads/novel/'], img[data-src*='/uploads/novel/'], img.cover").first();
    if (coverEl) {
        coverImg = coverEl.attr("data-src") || coverEl.attr("data-lazy-src") || coverEl.attr("src") || "";
    }
    if (!coverImg) {
        var ogImg = doc.select("meta[property='og:image']").first();
        if (ogImg) coverImg = ogImg.attr("content");
    }
    if (coverImg) coverImg = resolveUrl(coverImg);

    var author = detailPair(doc, "author");
    if (!author) {
        var authEl = doc.select("[itemprop='author'] a, [itemprop='author'], a[href*='/author/'], div:nth-child(2) > div > span > a").first();
        if (authEl) author = authEl.text().trim();
    }

    var rawStatus = detailPair(doc, "status").toLowerCase();
    var ongoing = true;
    if (rawStatus.indexOf("complet") !== -1 || rawStatus.indexOf("finish") !== -1) {
        ongoing = false;
    }

    var genres = [];
    var tagEls = doc.select("a[itemprop='genre'], a[href*='/genre/'], a[href*='/genres/'], a[href*='/tag/'], div.col-sm ul a");
    var seenG = {};
    for (var i = 0; i < tagEls.size(); i++) {
        var tagEl = tagEls.get(i);
        var tag = tagEl.text().trim().replace(/^#/, "").trim();
        if (tag && tag.length < 50 && !seenG[tag]) {
            seenG[tag] = true;
            genres.push({ title: tag, input: tagEl.attr("href") || "/", script: "gen.js" });
        }
    }

    var descEl = doc.select("[itemprop='description'], #synopsis, .synopsis, #description, .description").first();
    if (!descEl) {
        var colFirst = doc.select("div.col-sm.pe-sm-0 > div:nth-child(1)").first();
        if (colFirst && colFirst.attr("class").indexOf("show_details") === -1) {
            descEl = colFirst;
        }
    }
    var description = "";
    if (descEl) {
        descEl.select("script, style, button, #dots, h1, h2, h3, h4, .show_details, ul").remove();
        description = descEl.html();
    }
    if (!description) {
        var ogDesc = doc.select("meta[property='og:description'], meta[name='description']").first();
        if (ogDesc) description = ogDesc.attr("content");
    }

    return Response.success({
        name: name,
        cover: coverImg,
        author: author,
        description: description,
        ongoing: ongoing,
        genres: genres,
        host: BASE_URL
    });
}
