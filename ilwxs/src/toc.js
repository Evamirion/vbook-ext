load('config.js');

function resolveUrl(href, pageUrl) {
    if (!href) return "";
    href = String(href).trim();
    if (href.indexOf("http://") === 0 || href.indexOf("https://") === 0) {
        return href;
    }
    if (href.charAt(0) === "/") {
        return base_url.replace(/\/+$/, "") + href;
    }
    var base = String(pageUrl || base_url).replace(/[^/]+$/, "");
    return base + href;
}

function execute(url) {
    let response = fetch(url);
    if (!response || !response.ok) return null;
    let doc = response.html("utf-8");
    const data = [];

    let dtList = doc.select("div#list dl dt");
    if (dtList.size() >= 2) {
        // Bỏ qua khối chương mới nhất (8 chương đầu nằm giữa <dt> thứ 1 và <dt> thứ 2)
        let children = doc.select("div#list dl").first().children();
        let dtSeen = 0;
        for (let i = 0; i < children.size(); i++) {
            let el = children.get(i);
            let tag = String(el.tagName()).toLowerCase();
            if (tag === "dt") {
                dtSeen++;
            } else if (tag === "dd" && dtSeen >= 2) {
                let a = el.select("a").first();
                if (a) {
                    let href = a.attr("href");
                    if (href) {
                        data.push({
                            name: a.text(),
                            url: resolveUrl(href, url),
                            host: base_url
                        });
                    }
                }
            }
        }
    }

    // Fallback nếu trang không có đủ 2 thẻ <dt>: lọc trùng các chương đầu bị lặp lại ở cuối
    if (data.length === 0) {
        let allItems = [];
        let seenTail = {};
        let dds = doc.select("div#list dl dd");
        for (let i = 0; i < dds.size(); i++) {
            let a = dds.get(i).select("a").first();
            if (a && a.attr("href")) {
                allItems.push({
                    name: a.text(),
                    url: resolveUrl(a.attr("href"), url),
                    host: base_url
                });
            }
        }
        if (allItems.length > 8) {
            for (let j = 8; j < allItems.length; j++) {
                seenTail[allItems[j].url] = true;
            }
            let skipPrefix = 0;
            while (skipPrefix < 8 && seenTail[allItems[skipPrefix].url]) {
                skipPrefix++;
            }
            for (let k = skipPrefix; k < allItems.length; k++) {
                data.push(allItems[k]);
            }
        } else {
            for (let k = 0; k < allItems.length; k++) {
                data.push(allItems[k]);
            }
        }
    }

    return Response.success(data);
}
