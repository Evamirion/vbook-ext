load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let idOrSlug = extractTitleId(url);
    let response = apiGet("/api/v1/title/detail/" + encodeURIComponent(idOrSlug));
    if (!response.ok) return Response.error("HTTP " + response.status);

    let json = response.json();
    let data = json && json.data ? json.data : null;
    if (!data) return Response.error("Không tìm thấy thông tin truyện");

    let authors = [];
    if (data.author && data.author.length) {
        for (let i = 0; i < data.author.length; i++) {
            if (data.author[i] && data.author[i].name) {
                authors.push(String(data.author[i].name));
            }
        }
    }

    let descText = "";
    if (Array.isArray(data.description)) {
        descText = data.description.join("\n");
    } else if (data.description) {
        descText = String(data.description);
    }

    let detailLines = [];
    if (data.alternateName && data.alternateName.length) {
        detailLines.push("Tên khác: " + data.alternateName.join(", "));
    }
    if (data.status) {
        detailLines.push("Trạng thái: " + String(data.status));
    }
    if (data.ratings && data.ratings.rating_average != null) {
        let ratingStr = "Đánh giá: " + String(data.ratings.rating_average);
        if (data.ratings.total_rating != null) {
            ratingStr += " (" + String(data.ratings.total_rating) + " lượt)";
        }
        detailLines.push(ratingStr);
    }

    let genres = [];
    if (data.tags && data.tags.length) {
        for (let j = 0; j < data.tags.length; j++) {
            let t = data.tags[j];
            if (!t || !t.name) continue;
            let inp = t.id ? ("tag=" + String(t.id)) : String(t.name);
            genres.push({
                title: String(t.name),
                input: inp,
                script: "search.js"
            });
        }
    }

    let canonicalId = data.id ? String(data.id) : idOrSlug;
    let statusLower = String(data.status || "").toLowerCase();

    return Response.success({
        name: String(data.name || ""),
        author: authors.join(", "),
        cover: resolveCover(data.image),
        description: descText,
        detail: detailLines.join("\n"),
        url: BASE_URL + "/title-detail/" + canonicalId,
        type: "comic",
        format: "comic",
        ongoing: statusLower === "" || statusLower === "ongoing" || statusLower === "hiatus",
        nsfw: true,
        locale: LANG_FILTER_ON ? TARGET_LANG : "global",
        genres: genres
    });
}
