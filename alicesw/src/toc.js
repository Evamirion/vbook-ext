load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let ref = resolveBook(url);
    if (!ref) return Response.error("URL không hợp lệ");
    let data = apiGet("/books/" + ref.id + "/chapters");
    if (!data) return Response.error("Không tải được mục lục");

    let chapters = [];
    for (let i = 0; i < data.length; i++) {
        let c = data[i];
        if (c.status && c.status !== "published") continue;
        let paid = c.is_free === false;
        chapters.push({
            name: String(c.display_title || c.title || ("第" + (i + 1) + "章")),
            url: BASE_URL + "/read/" + c.chapter_no,
            pay: paid,
            lock: paid && c.is_unlocked !== true
        });
    }
    return Response.success(chapters);
}
