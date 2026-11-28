load('config.js');
function execute() {
    let data = apiGet("/categories");
    if (!data) return Response.error("Không tải được thể loại");
    let genres = [];
    for (let i = 0; i < data.length; i++) {
        let c = data[i];
        if (c.is_active === false) continue;
        genres.push({
            title: String(c.name),
            input: "/books?category_id=" + c.id + "&sort_by=last_chapter_at&sort_order=desc",
            script: "list.js"
        });
    }
    return Response.success(genres);
}
