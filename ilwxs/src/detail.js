load('config.js');

function execute(url) {
    let response = fetch(url);
    if (!response || !response.ok) return null;
    let doc = response.html("utf-8");
    let coverImg = doc.select("div#fmimg img").attr("src");
    if (coverImg && coverImg.charAt(0) === "/") {
        coverImg = base_url.replace(/\/+$/, "") + coverImg;
    }
    let infoPs = doc.select("div#info p");
    let author = infoPs.size() > 0 ? infoPs.get(0).text() : "";
    let detail = infoPs.size() > 1 ? infoPs.get(1).text() : "";
    let description = doc.select("div#intro").html();
    return Response.success({
        name: doc.select("div#info h1").text(),
        cover: coverImg,
        author: author,
        description: description,
        detail: detail,
        host: base_url
    });
}
