load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let workId = extractWorkId(url);
    if (!workId) return Response.error("URL không hợp lệ (không tìm thấy workId)");

    let canonicalUrl = BASE_URL + "/works/" + workId;
    let res = fetchHtml(canonicalUrl);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let doc = res.html();
    let apollo = parseApolloState(doc);
    let work = apollo ? apollo["Work:" + workId] : null;

    if (!work && apollo) {
        let keys = Object.keys(apollo);
        for (let i = 0; i < keys.length; i++) {
            if (keys[i].indexOf("Work:") === 0) {
                work = apollo[keys[i]];
                break;
            }
        }
    }

    if (work) {
        let title = String(work.title || "");
        let author = getAuthorName(apollo, work);
        let desc = String(work.introduction || work.catchphrase || "");
        let ongoing = String(work.serialStatus || "").toUpperCase() !== "COMPLETED";

        let detailLines = ["Work ID: " + workId];
        if (work.publicEpisodeCount != null) detailLines.push("Số chương: " + String(work.publicEpisodeCount));
        if (work.totalReviewPoint != null) detailLines.push("Điểm đánh giá: ★" + String(work.totalReviewPoint));
        if (work.lastEpisodePublishedAt) detailLines.push("Cập nhật: " + String(work.lastEpisodePublishedAt).substring(0, 10));

        let genres = [];
        if (Array.isArray(work.tagLabels)) {
            for (let j = 0; j < work.tagLabels.length; j++) {
                let tg = String(work.tagLabels[j] || "").trim();
                if (tg) genres.push({ title: tg, input: tg, script: "search.js" });
            }
        }

        return Response.success({
            name: title,
            author: author,
            cover: "",
            description: desc,
            detail: detailLines.join("\n"),
            url: canonicalUrl,
            type: "novel",
            format: "novel",
            ongoing: ongoing,
            nsfw: false,
            locale: "ja",
            genres: genres
        });
    }

    // Fallback DOM
    let titleDom = doc.select("h1").first().text().trim() || doc.select("title").text().trim();
    let descDom = doc.select('meta[name="description"]').attr("content");
    return Response.success({
        name: titleDom || workId,
        author: "",
        cover: "",
        description: descDom,
        detail: "Work ID: " + workId,
        url: canonicalUrl,
        type: "novel",
        format: "novel",
        ongoing: true,
        nsfw: false,
        locale: "ja",
        genres: []
    });
}
