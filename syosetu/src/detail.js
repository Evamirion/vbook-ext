load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let ncode = extractNcode(url);
    if (!ncode) return Response.error("URL không hợp lệ (không tìm thấy ncode)");

    let apiRes = fetchNovelApi({ ncode: ncode });
    if (apiRes.ok) {
        let arr = apiRes.json();
        if (Array.isArray(arr) && arr.length > 1 && arr[1]) {
            let it = arr[1];
            let genres = [];
            let gId = it.genre != null ? String(it.genre) : "";
            if (gId && GENRE_MAP[gId]) {
                genres.push({ title: GENRE_MAP[gId], input: "genre=" + gId, script: "search.js" });
            }
            if (it.keyword) {
                let kws = String(it.keyword).trim().split(/\s+/);
                for (let i = 0; i < kws.length; i++) {
                    if (kws[i]) genres.push({ title: kws[i], input: kws[i], script: "search.js" });
                }
            }
            let epInfo = Number(it.noveltype) === 2 ? "Truyện ngắn (短編)" : (String(it.general_all_no || 0) + " chương");
            let detailLines = [
                "Ncode: " + String(it.ncode || ncode).toUpperCase(),
                "Số chương: " + epInfo
            ];
            if (it.global_point != null) detailLines.push("Điểm tổng: " + String(it.global_point));
            if (it.general_lastup) detailLines.push("Cập nhật: " + String(it.general_lastup));

            return Response.success({
                name: String(it.title || ncode),
                author: String(it.writer || ""),
                cover: "",
                description: String(it.story || ""),
                detail: detailLines.join("\n"),
                url: BASE_URL + "/" + ncode + "/",
                type: "novel",
                format: "novel",
                ongoing: Number(it.end) !== 0,
                nsfw: false,
                locale: "ja",
                genres: genres
            });
        }
    }

    let res = fetchHtml(url);
    if (!res.ok) return Response.error("HTTP " + res.status);
    let doc = res.html();
    let title = doc.select("h1.p-novel__title").first().text().trim() || doc.select(".novel_title").first().text().trim();
    let author = doc.select("div.p-novel__author").first().text().replace(/^作者：/, "").trim() ||
        doc.select(".novel_writername").first().text().replace(/^作者：/, "").trim();
    let desc = doc.select("div.p-novel__summary").html() || doc.select("#novel_ex").html();

    return Response.success({
        name: title || ncode,
        author: author,
        cover: "",
        description: desc,
        detail: "Ncode: " + ncode.toUpperCase(),
        url: BASE_URL + "/" + ncode + "/",
        type: "novel",
        format: "novel",
        ongoing: true,
        nsfw: false,
        locale: "ja",
        genres: []
    });
}
