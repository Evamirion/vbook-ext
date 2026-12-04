load('config.js');

function parseFilterQuery(str) {
    let map = {};
    let parts = str.split("&");
    for (let i = 0; i < parts.length; i++) {
        let kv = parts[i].split("=");
        if (kv.length >= 2) {
            map[kv[0]] = decodeURIComponent(kv.slice(1).join("="));
        }
    }
    return map;
}

function execute(query, page) {
    query = String(query || "").trim();
    let pageNum = parseInt(page || "1", 10) || 1;
    let lim = 20;
    let st = (pageNum - 1) * lim + 1;
    if (st > 2000) return Response.success([], "");

    let queries = {
        of: "t-n-w-g-ga-e-nt-gp-gl",
        lim: String(lim),
        st: String(st),
        order: "new"
    };

    if (/^(order|genre)=/.test(query)) {
        let f = parseFilterQuery(query);
        if (f.order) queries.order = f.order;
        if (f.genre) {
            queries.genre = f.genre;
            if (!f.order) queries.order = "hyoka";
        }
    } else if (query) {
        queries.word = query;
        queries.order = "hyoka";
    }

    let res = fetchNovelApi(queries);
    if (!res.ok) return Response.error("HTTP " + res.status);

    let arr = res.json();
    if (!Array.isArray(arr) || arr.length === 0) {
        return Response.error("Không nhận được dữ liệu từ Syosetu API");
    }

    let allCount = arr[0] && arr[0].allcount != null ? Number(arr[0].allcount) : 0;
    let items = [];
    for (let i = 1; i < arr.length; i++) {
        let it = arr[i];
        if (!it || !it.ncode || !it.title) continue;
        let ncode = String(it.ncode).toLowerCase();
        let gLabel = GENRE_MAP[String(it.genre)] || "";
        let epText = Number(it.noveltype) === 2 ? "短編" : (String(it.general_all_no || 0) + " 話");
        let descParts = [];
        if (it.writer) descParts.push(String(it.writer));
        descParts.push(epText);

        items.push({
            name: String(it.title),
            cover: "",
            link: BASE_URL + "/" + ncode + "/",
            description: descParts.join(" · "),
            tag: gLabel
        });
    }

    let hasNext = (st + lim - 1) < Math.min(allCount, 2000) && items.length > 0;
    return Response.success(items, hasNext ? String(pageNum + 1) : "");
}
