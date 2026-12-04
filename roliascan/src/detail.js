load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let cleanUrl = url.split("?")[0].split("#")[0];
    let res = fetch(cleanUrl);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let doc = res.html();
    let slug = extractSlug(cleanUrl);
    let mangaId = doc.select("body").attr("data-manga-id");
    if (!mangaId) {
        let qm = url.match(/[?&]manga_id=(\d+)/);
        if (qm) mangaId = qm[1];
    }
    if (mangaId) {
        mangaId = String(mangaId).trim();
        try {
            cacheStorage.setItem("rolia_id_" + slug, mangaId);
        } catch (error) {
        }
    }

    let title = doc.select("h1").first().text().trim();
    let cover = doc.select('img[alt^="Cover for"]').first().attr("src");
    let author = "";
    let status = "";

    doc.select('script[type="application/ld+json"]').forEach(function (el) {
        try {
            let ld = JSON.parse(el.html());
            let list = Array.isArray(ld) ? ld : (ld && ld["@graph"] ? ld["@graph"] : [ld]);
            for (let i = 0; i < list.length; i++) {
                let obj = list[i];
                if (!obj) continue;
                let tp = String(obj["@type"] || "");
                if (tp === "ComicSeries" || tp === "Book") {
                    if (!cover && obj.image) {
                        cover = typeof obj.image === "string" ? obj.image : (obj.image.url || "");
                    }
                    if (!author && obj.author) {
                        if (typeof obj.author === "string") author = obj.author;
                        else if (obj.author.name) author = String(obj.author.name);
                        else if (Array.isArray(obj.author)) {
                            author = obj.author.map(function (a) { return a.name || a; }).join(", ");
                        }
                    }
                    if (!status && obj.status) status = String(obj.status);
                }
            }
        } catch (error) {
        }
    });

    if (!cover) {
        cover = doc.select('meta[property="og:image"]').attr("content");
    }

    let descParts = [];
    doc.select("#description-content-tab p").forEach(function (p) {
        let t = p.text().trim();
        if (t) descParts.push(t);
    });
    if (descParts.length === 0) {
        let fallbackDesc = doc.select("#description-content-tab").text().trim();
        if (fallbackDesc) descParts.push(fallbackDesc);
    }

    let genres = [];
    let seenGenre = {};
    doc.select('a[href*="/tag/"]').forEach(function (a) {
        let gName = a.text().trim();
        if (!gName || seenGenre[gName]) return;
        seenGenre[gName] = true;
        genres.push({
            title: gName,
            input: gName,
            script: "search.js"
        });
    });

    let canonicalUrl = cleanUrl + (mangaId ? ("?manga_id=" + mangaId) : "");
    let ongoing = status.toLowerCase().indexOf("complet") === -1;

    return Response.success({
        name: title || slug,
        author: author,
        cover: fixImageUrl(cover),
        description: descParts.join("\n"),
        detail: status ? ("Status: " + status) : "",
        url: canonicalUrl,
        type: "comic",
        format: "comic",
        ongoing: ongoing,
        nsfw: false,
        locale: "en",
        genres: genres
    });
}
