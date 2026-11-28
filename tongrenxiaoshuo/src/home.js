function execute() {
    return Response.success([
        { title: "連載同人", input: "/trxs/serialized", script: "search.js" }
        { title: "排行榜", input: "/top/month", script: "search.js" },
        { title: "排行榜", input: "/top/total", script: "search.js" },
        { title: "全本同人", input: "/trxs/completed", script: "search.js" },

    ]);
}
