load('config.js');

function execute(url) {
    url = normalizeUrl(stripHash(url));
    let res = fetchHtml(url);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let doc = res.html();
    let name = doc.select("span.title").first().text().replace(/[《》]/g, "").trim();
    if (!name) {
        name = doc.select("h1").first().text().replace(/[《》]/g, "").trim();
    }
    if (!name) {
        return Response.error("Không tải được thông tin truyện (có thể bị chặn Cloudflare)");
    }

    let author = doc.select("span.author a").first().text().trim();
    if (!author) author = doc.select("span.author").first().text().replace(/^作者[:：]/, "").trim();
    let cover = fixImageUrl(doc.select(".thumbnail img").first().attr("src"));
    let desc = doc.select(".description").first().html();

    let detailLines = [];
    let statusText = "";
    doc.select("table tr").forEach(function (tr) {
        let tds = tr.select("td");
        if (tds.size() >= 2) {
            let k = tds.get(0).text().trim();
            let v = tds.get(1).text().trim();
            if (k && v) {
                detailLines.push(k + ": " + v);
                statusText += " " + v;
            }
        }
    });

    let genres = [];
    let seenGenre = {};
    doc.select("ul.hashtag li.item a").forEach(function (a) {
        let title = a.text().trim();
        let href = a.attr("href");
        if (!title || seenGenre[title]) return;
        seenGenre[title] = true;
        genres.push({
            title: title,
            input: href ? normalizeUrl(stripHash(href)) : title,
            script: "search.js"
        });
    });

    let ongoing = statusText.indexOf("已完結") === -1 && statusText.indexOf("完結") === -1;

    return Response.success({
        name: name,
        author: author,
        cover: cover,
        description: desc,
        detail: detailLines.join("\n"),
        url: url,
        type: "novel",
        format: "novel",
        ongoing: ongoing,
        nsfw: true,
        locale: "zh-TW",
        genres: genres
    });
}
