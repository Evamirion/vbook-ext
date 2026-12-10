load("config.js");

function escapeHtml(s) {
    return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function execute(url) {
    var doc = fetchDoc(url);
    if (!doc) return Response.error("Không tải được nội dung chương (Cloudflare).");

    var contentEl = doc.select("#read-novel, .read-novel, #chapter-content, .chapter-content, article").first();
    if (!contentEl) return null;

    contentEl.select("script, style, noscript, iframe, ins, input, button, form, svg, nav, header, footer, .ads, .ad, .advertisement").remove();

    var rawHtml = contentEl.html();
    if (!rawHtml) return null;

    // Chuẩn hóa mọi dòng/đoạn (kể cả text trần không nằm trong <p> hoặc ngăn bằng <br>) thành các thẻ <p>...</p>
    var normalized = String(rawHtml)
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/?(p|div|h[1-6]|li|blockquote|section|article)\b[^>]*>/gi, "\n");

    // Gỡ các thẻ inline còn lại
    var textOnly = Html.parse("<div>" + normalized + "</div>").text();
    // Dùng regex tách dòng từ HTML đã thay block/br để giữ nguyên xuống dòng
    var stripped = normalized.replace(/<[^>]+>/g, "");
    var parsedText = Html.parse("<pre>" + stripped + "</pre>").text();

    var lines = parsedText.replace(/\r\n/g, "\n").split("\n");
    var out = [];
    for (var i = 0; i < lines.length; i++) {
        var ln = lines[i].replace(/[ \t]+/g, " ").trim();
        if (!ln) continue;
        if (/read\s+(?:latest|free)\s+(?:chapters?|novels?)\s+(?:at|on)\s+(?:www\.)?empirenovel\.com/i.test(ln)) continue;
        if (/empire\s*novel\s*-\s*the\s+best\s+website\s+to\s+read\s+light\s+novels/i.test(ln)) continue;
        out.push("<p>" + escapeHtml(ln) + "</p>");
    }

    if (out.length === 0) {
        return Response.success(rawHtml);
    }
    return Response.success(out.join("\n"));
}
