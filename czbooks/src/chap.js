load('config.js');

function execute(url) {
    url = normalizeUrl(stripHash(url));
    let res = fetchHtml(url);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let doc = res.html();
    let title = doc.select(".name").first().text().trim();
    if (!title) title = doc.select("h1").first().text().trim();

    let contentEl = doc.select(".content").first();
    contentEl.select("script, style, ins, .ads, .advertisement").remove();
    let content = contentEl.html();

    if (!content || !content.trim()) {
        return Response.error("Không tìm thấy nội dung chương (có thể bị chặn Cloudflare)");
    }

    return Response.success(content, title);
}
