load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    let workId = extractWorkId(url);
    if (!workId) return Response.error("Không tìm thấy workId");

    let canonicalUrl = BASE_URL + "/works/" + workId;
    let res = fetchHtml(canonicalUrl);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let doc = res.html();
    let apollo = parseApolloState(doc);
    let chapters = [];

    if (apollo) {
        let work = apollo["Work:" + workId];
        if (!work) {
            let keys = Object.keys(apollo);
            for (let k = 0; k < keys.length; k++) {
                if (keys[k].indexOf("Work:") === 0) {
                    work = apollo[keys[k]];
                    break;
                }
            }
        }

        if (work && Array.isArray(work.tableOfContents)) {
            for (let i = 0; i < work.tableOfContents.length; i++) {
                let tocNode = resolveRef(apollo, work.tableOfContents[i]);
                if (!tocNode) continue;

                let chapObj = tocNode.chapter ? resolveRef(apollo, tocNode.chapter) : null;
                if (chapObj && chapObj.title) {
                    chapters.push({
                        name: String(chapObj.title),
                        url: canonicalUrl,
                        type: "section"
                    });
                }

                let epRefs = tocNode.episodeUnions || tocNode.episodes || [];
                for (let j = 0; j < epRefs.length; j++) {
                    let ep = resolveRef(apollo, epRefs[j]);
                    if (!ep || !ep.id) continue;
                    chapters.push({
                        name: String(ep.title || ("Episode " + String(ep.id))),
                        url: canonicalUrl + "/episodes/" + String(ep.id),
                        description: ep.publishedAt ? String(ep.publishedAt).substring(0, 10) : "",
                        lock: false,
                        pay: false
                    });
                }
            }
        }

        // Fallback: scan Episode:* keys in __APOLLO_STATE__
        if (chapters.length === 0) {
            let allKeys = Object.keys(apollo);
            for (let m = 0; m < allKeys.length; m++) {
                let key = allKeys[m];
                if (key.indexOf("Episode:") !== 0) continue;
                let ep = apollo[key];
                if (!ep || !ep.id || !ep.title) continue;
                chapters.push({
                    name: String(ep.title),
                    url: canonicalUrl + "/episodes/" + String(ep.id),
                    description: ep.publishedAt ? String(ep.publishedAt).substring(0, 10) : "",
                    lock: false,
                    pay: false
                });
            }
        }
    }

    if (chapters.length === 0) {
        return Response.error("Không tìm thấy mục lục chương");
    }
    return Response.success(chapters);
}
