function execute() {
    return Response.success([
        { title: "Manga (Nhật)", input: "type=manga", script: "search.js" },
        { title: "Manhwa (Hàn)", input: "type=manhwa", script: "search.js" },
        { title: "Manhua (Trung)", input: "type=manhua", script: "search.js" },
        { title: "Comics", input: "type=comics", script: "search.js" },
        { title: "Shounen", input: "demo=shounen", script: "search.js" },
        { title: "Shoujo", input: "demo=shoujo", script: "search.js" },
        { title: "Seinen", input: "demo=seinen", script: "search.js" },
        { title: "Josei", input: "demo=josei", script: "search.js" },
        { title: "Đang tiến hành", input: "status=ongoing", script: "search.js" },
        { title: "Hoàn thành", input: "status=completed", script: "search.js" },
        { title: "Tạm ngưng", input: "status=hiatus", script: "search.js" },
        { title: "Gore (18+)", input: "tag=685148d115e8b86aae68e4f3", script: "search.js" },
        { title: "Sexual Violence (18+)", input: "tag=685146c5f3ed681c80f257e7", script: "search.js" }
    ]);
}
