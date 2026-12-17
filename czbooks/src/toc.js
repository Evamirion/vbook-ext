load('config.js');

function parseChaptersFromDoc(doc, pageUrl, seenUrl) {
    let items = [];
    let nodes = doc.select(".volume, #chapter-list > li, ul.chapter-list > li");
    nodes.forEach(function (el) {
        let cls = String(el.attr("class") || "");
        if (cls.indexOf("volume") !== -1) {
            let volName = el.text().trim();
            if (volName) {
                items.push({
                    name: volName,
                    url: pageUrl,
                    type: "section"
                });
            }
            return;
        }
        el.select("a").forEach(function (a) {
            let href = a.attr("href");
            if (!href) return;
            let chapUrl = normalizeUrl(href);
            if (seenUrl[chapUrl]) return;
            seenUrl[chapUrl] = true;
            let chapName = a.text().trim();
            if (!chapName) return;
            items.push({
                name: chapName,
                url: chapUrl,
                description: "",
                lock: false,
                pay: false
            });
        });
    });
    return items;
}

function execute(url) {
    url = normalizeUrl(stripHash(url));
    let res = fetchHtml(url);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let doc = res.html();
    let seenUrl = {};
    let chapters = parseChaptersFromDoc(doc, url, seenUrl);

    // Handle paginated chapter list if present
    let maxPage = 1;
    let basePath = url.replace(/\/+$/, "");
    doc.select("ul.nav.paginate a, .nav.paginate a").forEach(function (a) {
        let href = a.attr("href");
        if (!href) return;
        let m = href.match(/[?&]page=(\d+)|\/(\d+)(?:\/?$)/);
        if (m) {
            let pn = parseInt(m[1] || m[2], 10);
            if (pn > maxPage) maxPage = pn;
        }
    });

    if (maxPage > 1) {
        for (let p = 2; p <= maxPage; p++) {
            let nextUrl = basePath + "?page=" + String(p);
            let pRes = fetchHtml(nextUrl);
            if (!pRes.ok) break;
            let more = parseChaptersFromDoc(pRes.html(), nextUrl, seenUrl);
            if (more.length === 0) break;
            for (let i = 0; i < more.length; i++) chapters.push(more[i]);
        }
    }

    if (chapters.length === 0) {
        return Response.error("Không tìm thấy chương nào trong mục lục");
    }

    return Response.success(chapters);
}
