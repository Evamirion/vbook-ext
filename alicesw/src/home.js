function execute() {
    return Response.success([
        { title: "最新更新", input: "/books?sort_by=last_chapter_at&sort_order=desc", script: "list.js" },
        { title: "最新作品", input: "/books?sort_by=created_at&sort_order=desc", script: "list.js" },
        { title: "热门阅读", input: "/books?sort_by=view_count&sort_order=desc", script: "list.js" },
        { title: "收藏最多", input: "/books?sort_by=favorite_count&sort_order=desc", script: "list.js" },
        { title: "完结佳作", input: "/books?status=completed&sort_by=favorite_count&sort_order=desc", script: "list.js" }
    ]);
}
