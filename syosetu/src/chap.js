load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let res = fetchHtml(url);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let doc = res.html();
    let title = doc.select("h1.p-novel__title").first().text().trim() ||
        doc.select(".novel_subtitle").first().text().trim();

    let parts = [];
    let preface = doc.select("div.p-novel__text--preface, #novel_p");
    if (preface.size() > 0) {
        parts.push(preface.html());
        parts.push("<hr/>");
    }

    let body = doc.select("div.p-novel__text:not(.p-novel__text--preface):not(.p-novel__text--afterword)");
    if (body.size() > 0) {
        parts.push(body.html());
    } else {
        let oldBody = doc.select("#novel_honbun");
        if (oldBody.size() > 0) parts.push(oldBody.html());
    }

    let afterword = doc.select("div.p-novel__text--afterword, #novel_a");
    if (afterword.size() > 0) {
        parts.push("<hr/>");
        parts.push(afterword.html());
    }

    let content = parts.join("\n");
    if (!content.trim()) {
        return Response.error("Không tìm thấy nội dung chương");
    }
    return Response.success(content, title);
}
