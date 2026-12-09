function execute() {
    return Response.success([
        { title: "最新更新", input: "/latest", script: "list.js" },
        { title: "最新入库", input: "/release", script: "list.js" },
        { title: "热门排行", input: "/popular", script: "list.js" },
        { title: "完本小说", input: "/completed", script: "list.js" }
    ]);
}
