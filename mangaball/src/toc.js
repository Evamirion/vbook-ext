load('config.js');

function resolveTitleIdForToc(url) {
    let idOrSlug = extractTitleId(url);
    if (/^[a-f0-9]{24}$/i.test(idOrSlug)) return idOrSlug;
    let res = apiGet("/api/v1/title/detail/" + encodeURIComponent(idOrSlug));
    if (!res.ok) return idOrSlug;
    let j = res.json();
    return (j && j.data && j.data.id) ? String(j.data.id) : idOrSlug;
}

function formatChapterName(ch, showLangTag) {
    let parts = [];
    if (showLangTag && ch.lang) {
        parts.push("[" + String(ch.lang).toUpperCase() + "]");
    }
    if (ch.volume != null && Number(ch.volume) > 0) {
        parts.push("Vol." + String(ch.volume));
    }
    if (ch.number != null && String(ch.number) !== "") {
        parts.push("Ch." + String(ch.number));
    }
    let prefix = parts.join(" ");
    let title = ch.name ? String(ch.name).trim() : "";
    if (title && title !== String(ch.number)) {
        return prefix ? (prefix + " - " + title) : title;
    }
    return prefix || title || ("Chapter " + String(ch.id));
}

function execute(url) {
    url = normalizeUrl(url);
    let titleId = resolveTitleIdForToc(url);

    let response = apiPostJson("/api/v1/chapter/chapter-listing-by-title-id", {
        title_id: titleId
    });
    if (!response.ok) return Response.error("HTTP " + response.status);

    let json = response.json();
    let list = json && json.data ? json.data : [];

    let filtered = [];
    for (let i = 0; i < list.length; i++) {
        let ch = list[i];
        if (!ch || !ch.id) continue;
        if (LANG_FILTER_ON) {
            let chLang = String(ch.lang || "").toLowerCase();
            if (chLang !== TARGET_LANG) continue;
        }
        filtered.push(ch);
    }

    if (filtered.length === 0) {
        if (LANG_FILTER_ON) {
            return Response.error("Không có chương " + getLangFullName() + " nào trong mục lục");
        }
        return Response.error("Không có chương nào trong mục lục");
    }

    filtered.sort(function (a, b) {
        let na = a.number != null ? Number(a.number) : 0;
        let nb = b.number != null ? Number(b.number) : 0;
        if (na !== nb) return na - nb;
        let ta = a.created_at ? String(a.created_at) : "";
        let tb = b.created_at ? String(b.created_at) : "";
        return ta < tb ? -1 : (ta > tb ? 1 : 0);
    });

    let showLangTag = !LANG_FILTER_ON;
    let chapters = [];
    for (let j = 0; j < filtered.length; j++) {
        let item = filtered[j];
        let descParts = [];
        if (item.group && item.group.name) descParts.push(String(item.group.name));
        if (item.created_at) descParts.push(String(item.created_at).substring(0, 10));
        chapters.push({
            name: formatChapterName(item, showLangTag),
            url: BASE_URL + "/chapter-detail/" + String(item.id),
            description: descParts.join(" · "),
            lock: false,
            pay: false
        });
    }

    return Response.success(chapters);
}
