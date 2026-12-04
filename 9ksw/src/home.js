function execute() {
    var BASE_URL = "https://9ksw.com";
    return Response.success([
        { title: "最新更新", input: BASE_URL + "/latest", script: "gen.js" },
        { title: "最新入库", input: BASE_URL + "/release", script: "gen.js" },
        { title: "热门排行", input: BASE_URL + "/popular", script: "gen.js" },
        { title: "完本小说", input: BASE_URL + "/completed", script: "gen.js" }
    ]);
}
