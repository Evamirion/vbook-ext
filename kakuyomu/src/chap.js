load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let res = fetchHtml(url);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let doc = res.html();
    let title = doc.select(".widget-episodeTitle, h1").first().text().trim();
    let body = doc.select("div.widget-episodeBody, div.js-episode-body");
    if (body.size() === 0) {
        return Response.error("Không tìm thấy nội dung chương");
    }
    return Response.success(body.first().html(), title);
}
