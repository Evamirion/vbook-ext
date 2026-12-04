load('config.js');

function extractChapterId(url) {
    let str = String(url || "");
    let qm = str.match(/[?&]cid=(\d+)/);
    if (qm) return qm[1];
    let clean = str.split("?")[0].split("#")[0].replace(/\/+$/, "");
    let seg = clean.substring(clean.lastIndexOf("/") + 1);
    let idx = seg.lastIndexOf("-");
    if (idx !== -1) return seg.substring(idx + 1);
    return seg;
}

function execute(url) {
    url = normalizeUrl(url);
    let chapterId = extractChapterId(url);
    if (!chapterId) return Response.error("Không tìm thấy ID chương");

    let res = apiGet("/auth/chapter-content", { chapter_id: String(chapterId) });
    if (!res.ok) return Response.error("HTTP " + res.status);

    let json = res.json();
    let list = json && json.images ? json.images : [];
    if (!list.length) return Response.error("Không tìm thấy ảnh của chương này");

    let images = [];
    for (let i = 0; i < list.length; i++) {
        let src = fixImageUrl(list[i]);
        if (src) images.push(src);
    }
    return Response.success(images);
}
