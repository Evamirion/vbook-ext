load('config.js');

function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function textToHtml(raw) {
    var lines = String(raw || "").split(/\r?\n/);
    var out = [];
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();
        if (!line) continue;
        out.push("<p>" + escapeHtml(line) + "</p>");
    }
    return out.join("\n");
}

function encodeForm(obj) {
    var parts = [];
    for (var k in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, k)) {
            parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(obj[k])));
        }
    }
    return parts.join("&");
}

function execute(url) {
    url = normalizeUrl(url);
    var doc = fetchDoc(url);
    if (!doc) return Response.error("Không tải được trang chương");

    var html = doc.html();
    var title = doc.select(".chapter-title").text().trim();

    var m = /\$\.post\(\s*["']\/conapi\.php["']\s*,\s*(\{[\s\S]*?\})\s*,/i.exec(html);
    if (m) {
        var jsonStr = m[1].replace(/,\s*\}/g, "}");
        var payload = null;
        try {
            payload = JSON.parse(jsonStr);
        } catch (e) {
            payload = null;
        }
        if (payload) {
            var res = fetch(BASE_URL + "/conapi.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                    "X-Requested-With": "XMLHttpRequest",
                    "Accept": "application/json, text/javascript, */*; q=0.01",
                    "Referer": url,
                    "Origin": BASE_URL,
                    "User-Agent": "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
                },
                body: encodeForm(payload)
            });
            if (res && res.ok) {
                var data = res.json();
                if (data && data.success && data.content) {
                    return Response.success(textToHtml(data.content), title);
                }
            }
        }
    }

    var contentEl = doc.select("#chapter-content").first();
    if (contentEl) {
        var txt = contentEl.text().trim();
        if (txt && txt.indexOf("精彩内容正在加载中") === -1) {
            return Response.success(contentEl.html(), title);
        }
    }

    return Response.error("Không tải được nội dung chương");
}
