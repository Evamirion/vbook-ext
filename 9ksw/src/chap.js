function execute(url) {
    var BASE_URL = "https://9ksw.com";
    var target = url.indexOf("http") === 0 ? url : BASE_URL + (url.indexOf("/") === 0 ? url : "/" + url);

    var doc = null;
    var response = fetch(target, {
        headers: {
            "User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
            "Referer": BASE_URL + "/"
        }
    });
    if (response.ok) {
        doc = response.html();
    }

    var contentEl = doc ? doc.select("#chapter-content").first() : null;
    var textCheck = contentEl ? contentEl.text().trim() : "";

    if (!contentEl || textCheck.length === 0 || textCheck.indexOf("正在加载中") !== -1) {
        var browser = Engine.newBrowser();
        var launched = browser.launch(target, 10000);
        if (launched) {
            doc = (typeof launched === "string") ? Html.parse(launched) : launched;
        } else {
            var rawHtml = browser.html();
            if (rawHtml) {
                doc = (typeof rawHtml === "string") ? Html.parse(rawHtml) : rawHtml;
            }
        }
        browser.close();
        contentEl = doc ? doc.select("#chapter-content").first() : null;
    }

    if (!contentEl) return null;

    contentEl.select("script, ins, .ads, div[style*='display: none']").remove();
    return Response.success(contentEl.html());
}
