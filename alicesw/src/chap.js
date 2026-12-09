load('config.js');
function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function execute(url) {
    url = normalizeUrl(url);
    let m = /\/read\/(\d+)/.exec(url);
    if (!m) return Response.error("URL không hợp lệ");
    let data = apiGet("/chapters/" + m[1]);
    if (!data) return Response.error("Không tải được chương");
    if (data.can_read === false) return Response.error("Chương bị khóa (hãy nhập Authorization Token trong Cài đặt ext)");

    // Content is plain text lines mixed with <p><img src="/api/v1/media/..."></p> blocks;
    // the site also injects zero-width watermark characters, which are stripped.
    let raw = String(data.content || "").replace(/[\u200b-\u200f\u2060-\u2064\ufeff]/g, "");
    let lines = raw.split(/\r?\n/);
    let html = [];
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        if (!line) continue;
        if (/^<(p|img|div|figure)[\s>]/i.test(line)) {
            html.push(line.replace(/src="\/(?!\/)/g, 'src="' + BASE_URL + "/"));
        } else {
            html.push("<p>" + escapeHtml(line) + "</p>");
        }
    }
    let title = data.chapter ? String(data.chapter.display_title || data.chapter.title || "") : "";
    return Response.success(html.join("\n"), title);
}
