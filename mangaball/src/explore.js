load('config.js');

function execute() {
    let label = getLangLabel();
    return Response.success([
        {
            id: "popular",
            type: "horizontal_list",
            title: "Phổ biến (" + label + " · 18+)",
            script: "search.js",
            input: "sort=views",
            more: { type: "list", name: "Phổ biến (" + label + ")", script: "search.js", input: "sort=views" }
        },
        {
            id: "top_rated",
            type: "ranking",
            title: "Đánh giá cao (" + label + ")",
            script: "search.js",
            input: "sort=rating",
            more: { type: "list", name: "Đánh giá cao (" + label + ")", script: "search.js", input: "sort=rating" }
        },
        {
            id: "latest",
            type: "grid",
            title: "Mới cập nhật (" + label + " · 18+)",
            script: "search.js",
            input: "sort=lastupdate",
            more: { type: "list", name: "Mới cập nhật (" + label + ")", script: "search.js", input: "sort=lastupdate" }
        }
    ]);
}
