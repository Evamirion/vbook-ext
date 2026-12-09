let BASE_URL = "https://www.alicesw.com";
try {
    if (typeof DOMAIN !== "undefined" && DOMAIN) {
        BASE_URL = String(DOMAIN).trim().replace(/\/+$/, "");
    }
} catch (error) {
}

let USER_TOKEN = "";
try {
    if (typeof TOKEN !== "undefined" && TOKEN) {
        USER_TOKEN = String(TOKEN).trim()
            .replace(/^authorization\s*:\s*/i, "")
            .replace(/^bearer\s+/i, "");
    }
} catch (error) {
}

let USER_COOKIE = "";
try {
    if (typeof COOKIE !== "undefined" && COOKIE) {
        USER_COOKIE = String(COOKIE).trim().replace(/^cookie\s*:\s*/i, "");
    }
} catch (error) {
}

function apiUrl(path) {
    return BASE_URL + "/api/v1" + path;
}

function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

function absUrl(path) {
    if (!path) return "";
    if (path.indexOf("//") === 0) return "https:" + path;
    if (path.charAt(0) === "/") return BASE_URL + path;
    return path;
}

// The site is a Next.js SPA; all data comes from its public JSON API ({code:200, data}).
function apiGet(path) {
    let headers = {
        "Accept": "application/json",
        "Referer": BASE_URL + "/",
        "Origin": BASE_URL
    };
    if (USER_TOKEN) {
        headers["Authorization"] = "Bearer " + USER_TOKEN;
    }
    if (USER_COOKIE) {
        headers["Cookie"] = USER_COOKIE;
    }
    let response = fetch(apiUrl(path), { headers: headers });
    if (!response.ok) return null;
    let json = response.json();
    if (!json || Number(json.code) !== 200) return null;
    return json.data;
}

// Book pages use the public 6+ digit book_no (/books/120421); the API needs the internal id.
function resolveBook(url) {
    let m = /\/books\/(\d+)/.exec(url);
    if (!m) return null;
    let no = m[1];
    let data = apiGet("/books/by-no/" + no);
    let id = data && data.id ? String(data.id) : no;
    return { no: no, id: id };
}

function bookAuthor(b) {
    if (b.original_author) return String(b.original_author);
    if (b.author_name) return String(b.author_name);
    if (b.author && b.author.pen_name) return String(b.author.pen_name);
    return "";
}

function bookLink(b) {
    if (b.book_no) return BASE_URL + "/books/" + b.book_no;
    return BASE_URL + "/books/" + b.id;
}

function mapBook(b) {
    let finished = b.status === "completed" || b.is_finished === true;
    let desc = bookAuthor(b);
    if (b.chapter_count) desc += (desc ? " · " : "") + b.chapter_count + "章";
    return {
        name: String(b.title || ""),
        link: bookLink(b),
        cover: absUrl(b.cover_url),
        description: desc,
        tag: finished ? "完结" : ""
    };
}

// Shared paginated list: `path` is an API path with query, e.g. "/books?sort_by=view_count".
function listBooks(path, page) {
    page = page || "1";
    let url = path + (path.indexOf("?") === -1 ? "?" : "&") + "page=" + page + "&page_size=20";
    let data = apiGet(url);
    if (!data) return Response.error("Không tải được danh sách");
    let rows = data.books || data.items || [];
    let items = [];
    for (let i = 0; i < rows.length; i++) items.push(mapBook(rows[i]));
    let last = Number(data.total_pages) || 1;
    if (data.max_page && Number(data.max_page) < last) last = Number(data.max_page);
    let next = parseInt(page) < last && items.length > 0 ? String(parseInt(page) + 1) : "";
    return Response.success(items, next);
}
