load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let chapterId = extractChapterId(url);
    let response = apiGet("/api/v1/chapter-detail", { chapter_id: chapterId });
    if (!response.ok) return Response.error("HTTP " + response.status);

    let json = response.json();
    let chapter = json && json.data && json.data.chapter ? json.data.chapter : null;
    let pages = chapter && chapter.pages ? chapter.pages : [];
    if (!pages.length) return Response.error("Không tìm thấy ảnh của chương này");

    let images = [];
    for (let i = 0; i < pages.length; i++) {
        let src = String(pages[i] || "").trim();
        if (!src) continue;
        if (src.indexOf("//") === 0) src = "https:" + src;
        images.push(src);
    }
    return Response.success(images);
}
