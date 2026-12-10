load('config.js');

function execute(url, page) {
    if (!page) page = "1";
    let base = base_url.replace(/\/+$/, "");
    let response = fetch(base + url + page);
    if (!response || !response.ok) return null;
    let doc = response.html("utf-8");
    const data = [];
    let table = doc.select("div#alistbox");
    table.forEach(e => {
        let link = e.select("div.info .title a").first().attr("href");
        if (link && link.charAt(0) === "/") link = base + link;
        let cover = e.select(".pic a img").first().attr("src");
        if (cover && cover.charAt(0) === "/") cover = base + cover;
        data.push({
            name: e.select(".info .title h2").first().text(),
            link: link,
            cover: cover,
            description: e.select("div.info .title span").text(),
            host: base
        });
    });
    let nextHref = doc.select("#pagelink a.next").attr("href");
    let next = "";
    if (nextHref && nextHref.indexOf(url) !== -1) {
        next = nextHref.split(url)[1];
    }
    return Response.success(data, next);
}
