load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let ref = resolveBook(url);
    if (!ref) return Response.error("URL không hợp lệ");
    let b = apiGet("/books/" + ref.id);
    if (!b) return Response.error("Không tải được truyện");

    let finished = b.status === "completed";
    let info = [];
    if (b.category && b.category.name) info.push("分类: " + b.category.name);
    if (b.original_author && b.author && b.author.pen_name) info.push("上传: " + b.author.pen_name);
    if (b.word_count) info.push("字数: " + b.word_count);
    if (b.chapter_count) info.push("章节: " + b.chapter_count);
    info.push("状态: " + (finished ? "已完结" : "连载中"));
    if (b.last_chapter_at) info.push("更新: " + String(b.last_chapter_at).substring(0, 10));

    let genres = [];
    if (b.category && b.category.name) {
        genres.push({
            title: String(b.category.name),
            input: "/books?category_id=" + b.category.id + "&sort_by=last_chapter_at&sort_order=desc",
            script: "list.js"
        });
    }
    let tags = b.tags || [];
    for (let i = 0; i < tags.length; i++) {
        genres.push({
            title: String(tags[i].name),
            input: "/search/books?tag=" + encodeURIComponent(tags[i].name),
            script: "list.js"
        });
    }

    return Response.success({
        name: String(b.title || ""),
        author: bookAuthor(b),
        cover: absUrl(b.cover_url),
        description: String(b.synopsis || "").replace(/\n/g, "<br>"),
        detail: info.join("<br>"),
        url: BASE_URL + "/books/" + (b.book_no || ref.no),
        type: "novel",
        format: "novel",
        ongoing: !finished,
        nsfw: b.is_18plus !== false,
        locale: "zh",
        genres: genres,
        suggests: [
            { title: "相关推荐", input: String(b.id), script: "similar.js" }
        ]
    });
}
