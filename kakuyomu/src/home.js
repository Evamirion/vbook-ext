function execute() {
    return Response.success([
        { title: "Xếp hạng ngày", input: "/rankings/all/daily", script: "search.js" },
        { title: "Xếp hạng tuần", input: "/rankings/all/weekly", script: "search.js" },
        { title: "Xếp hạng tháng", input: "/rankings/all/monthly", script: "search.js" },
        { title: "Xếp hạng năm", input: "/rankings/all/yearly", script: "search.js" },
        { title: "Xếp hạng tổng", input: "/rankings/all/entire", script: "search.js" },
        { title: "Mới cập nhật", input: "/search?order=last_episode_published_at", script: "search.js" }
    ]);
}
