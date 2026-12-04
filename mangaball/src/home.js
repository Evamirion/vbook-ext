load('config.js');

function execute() {
    let badge = " (" + getLangLabel() + ")";
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới cập nhật" + badge, input: "sort=lastupdate", script: "search.js" },
        { title: "Phổ biến" + badge, input: "sort=views", script: "search.js" },
        { title: "Đánh giá cao" + badge, input: "sort=rating", script: "search.js" },
        { title: "Truyện mới" + badge, input: "sort=created_at", script: "search.js" },
        { title: "Tất cả truyện (18+)", input: "sort=lastupdate&lang=all", script: "search.js" }
    ]);
}
