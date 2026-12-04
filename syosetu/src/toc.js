load('config.js');

function parseChaptersFromDoc(doc, ncode) {
    let chapters = [];
    let epLinks = doc.select(".p-eplist__sublist a.p-eplist__subtitle, .novel_sublist2 .subtitle a");
    if (epLinks.size() > 0) {
        epLinks.forEach(function (a) {
            let href = a.attr("href");
            if (!href) return;
            chapters.push({
                name: a.text().trim(),
                url: normalizeUrl(href),
                description: "",
                lock: false,
                pay: false
            });
        });
        return chapters;
    }

    let rx = new RegExp("^/" + ncode + "/(\\d+)/?$", "i");
    doc.select("a").forEach(function (a) {
        let href = a.attr("href");
        if (rx.test(href)) {
            chapters.push({
                name: a.text().trim() || ("Episode " + href.match(rx)[1]),
                url: normalizeUrl(href),
                description: "",
                lock: false,
                pay: false
            });
        }
    });
    return chapters;
}

function detectMaxPage(doc) {
    let maxPage = 1;
    doc.select('a[href*="?p="], a[href*="&p="]').forEach(function (a) {
        let href = a.attr("href");
        let pm = href.match(/[?&]p=(\d+)/);
        if (pm) {
            let pn = parseInt(pm[1], 10);
            if (pn > maxPage) maxPage = pn;
        }
    });
    return maxPage;
}

function execute(url) {
    url = normalizeUrl(url);
    let ncode = extractNcode(url);
    if (!ncode) return Response.error("Không tìm thấy ncode");

    let baseBookUrl = BASE_URL + "/" + ncode + "/";
    let firstRes = fetchHtml(baseBookUrl);
    if (firstRes.ok) {
        let doc = firstRes.html();
        let chapters = parseChaptersFromDoc(doc, ncode);
        if (chapters.length > 0) {
            let maxPage = detectMaxPage(doc);
            let seenUrl = {};
            for (let s = 0; s < chapters.length; s++) {
                seenUrl[chapters[s].url] = true;
            }

            if (maxPage > 1) {
                for (let p = 2; p <= maxPage; p++) {
                    let pRes = fetchHtml(baseBookUrl + "?p=" + String(p));
                    if (!pRes.ok) break;
                    let more = parseChaptersFromDoc(pRes.html(), ncode);
                    for (let k = 0; k < more.length; k++) {
                        if (!seenUrl[more[k].url]) {
                            seenUrl[more[k].url] = true;
                            chapters.push(more[k]);
                        }
                    }
                }
            } else if (chapters.length >= 100) {
                for (let p = 2; p <= 50; p++) {
                    let pRes = fetchHtml(baseBookUrl + "?p=" + String(p));
                    if (!pRes.ok) break;
                    let more = parseChaptersFromDoc(pRes.html(), ncode);
                    if (more.length === 0) break;
                    let added = 0;
                    for (let k = 0; k < more.length; k++) {
                        if (!seenUrl[more[k].url]) {
                            seenUrl[more[k].url] = true;
                            chapters.push(more[k]);
                            added++;
                        }
                    }
                    if (added === 0 || more.length < 100) break;
                }
            }
            return Response.success(chapters);
        }

        let body = doc.select("div.p-novel__text, #novel_honbun");
        if (body.size() > 0) {
            let title = doc.select("h1.p-novel__title").first().text().trim() || "本編 (Truyện ngắn)";
            return Response.success([{
                name: title,
                url: baseBookUrl,
                description: "",
                lock: false,
                pay: false
            }]);
        }
    }

    let apiRes = fetchNovelApi({ ncode: ncode, of: "n-nt-ga-t" });
    if (apiRes.ok) {
        let arr = apiRes.json();
        if (Array.isArray(arr) && arr.length > 1 && arr[1]) {
            let it = arr[1];
            let totalEp = Number(it.general_all_no || 0);
            if (Number(it.noveltype) === 2 || totalEp <= 0) {
                return Response.success([{
                    name: String(it.title || "本編"),
                    url: baseBookUrl,
                    description: "",
                    lock: false,
                    pay: false
                }]);
            }
            let out = [];
            for (let i = 1; i <= totalEp; i++) {
                out.push({
                    name: "第" + String(i) + "話",
                    url: baseBookUrl + String(i) + "/",
                    description: "",
                    lock: false,
                    pay: false
                });
            }
            return Response.success(out);
        }
    }

    return Response.error("Không tìm thấy mục lục chương");
}
