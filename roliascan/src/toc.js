load('crypto.js');
load('config.js');

function pad2(n) {
    return n < 10 ? ("0" + String(n)) : String(n);
}

function buildAuthParams(offsetSec) {
    let ts = Math.floor(Date.now() / 1000) + (offsetSec || 0);
    let d = new Date(ts * 1000);
    let ymdh = String(d.getUTCFullYear()) +
        pad2(d.getUTCMonth() + 1) +
        pad2(d.getUTCDate()) +
        pad2(d.getUTCHours());
    let token = CryptoJS.MD5(String(ts) + "mng_ch_" + ymdh).toString().substring(0, 16);
    return { ts: String(ts), token: token };
}

function fetchChapterPage(mangaId, offset, limit, offsetSec) {
    let auth = buildAuthParams(offsetSec);
    return apiGet("/auth/manga-chapters", {
        manga_id: String(mangaId),
        offset: String(offset),
        limit: String(limit),
        order: "DESC",
        _ts: auth.ts,
        _t: auth.token
    });
}

function execute(url) {
    url = normalizeUrl(url);
    let mangaId = resolveMangaId(url);
    if (!mangaId) return Response.error("Không tìm thấy ID truyện để lấy mục lục");

    let limit = 500;
    let offset = 0;
    let offsetSec = 0;
    let seenId = {};
    let all = [];

    for (let pageIdx = 0; pageIdx < 30; pageIdx++) {
        let res = fetchChapterPage(mangaId, offset, limit, offsetSec);
        if (res.status === 403) {
            let dateHdr = res.header("Date") || res.header("date");
            if (dateHdr) {
                let serverMs = Date.parse(dateHdr);
                if (!isNaN(serverMs)) {
                    offsetSec = Math.floor(serverMs / 1000) - Math.floor(Date.now() / 1000);
                    res = fetchChapterPage(mangaId, offset, limit, offsetSec);
                }
            }
        }
        if (!res.ok) {
            if (all.length > 0) break;
            return Response.error("HTTP " + res.status);
        }

        let json = res.json();
        let list = json && json.chapters ? json.chapters : [];
        if (!list.length) break;

        let added = 0;
        for (let i = 0; i < list.length; i++) {
            let item = list[i];
            let k = item && item.id != null ? String(item.id) : String(offset + i);
            if (!seenId[k]) {
                seenId[k] = true;
                all.push(item);
                added++;
            }
        }
        if (added === 0) break;
        let hasMore = Boolean(json && json.has_more);
        if (!hasMore && list.length < limit) break;
        offset += list.length;
    }

    if (all.length === 0) {
        return Response.error("Không có chương nào trong mục lục");
    }

    all.reverse();

    let chapters = [];
    for (let j = 0; j < all.length; j++) {
        let ch = all[j];
        if (!ch) continue;
        let chNum = ch.chapter != null && String(ch.chapter) !== "" ? ("Chapter " + String(ch.chapter)) : "";
        let chTitle = ch.title ? unescapeHtmlText(ch.title).trim() : "";
        let name = chNum;
        if (chTitle && chTitle !== String(ch.chapter)) {
            name = chNum ? (chNum + " - " + chTitle) : chTitle;
        }
        if (!name) name = "Chapter " + String(ch.id || (j + 1));

        let chUrl = ch.url ? normalizeUrl(String(ch.url)).replace(/\/+$/, "") : (BASE_URL + "/read/chapter-" + String(ch.id));
        if (ch.id) {
            chUrl = chUrl + (chUrl.indexOf("?") === -1 ? "?" : "&") + "cid=" + String(ch.id);
        }

        chapters.push({
            name: name,
            url: chUrl,
            description: ch.date ? String(ch.date).substring(0, 10) : "",
            lock: false,
            pay: false
        });
    }

    return Response.success(chapters);
}
