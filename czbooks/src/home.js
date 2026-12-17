function execute() {
    return Response.success([
        { title: "Xếp hạng ngày", input: "/c/all/day", script: "search.js" },
        { title: "Xếp hạng tuần", input: "/c/all/week", script: "search.js" },
        { title: "Xếp hạng tổng", input: "/c/all/total", script: "search.js" },
        { title: "Tinh tuyển", input: "/c/normal/day", script: "search.js" },
        { title: "Yêu thích", input: "/c/favorite/day", script: "search.js" },
        { title: "Hoàn thành", input: "/c/finish/day", script: "search.js" },
        { title: "18+ Hot", input: "/c/hot/day", script: "search.js" },
        { title: "Nguyên tác", input: "/c/creator/new", script: "search.js" }
    ]);
}
