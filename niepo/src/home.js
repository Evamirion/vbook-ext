function execute() {
    var BASE_URL = "https://m.niepo.net";
    return Response.success([
        { title: "最近更新", input: BASE_URL + "/rank/lastupdate_0_0_0_1.html", script: "gen.js" },
        { title: "最新入库", input: BASE_URL + "/rank/postdate_0_0_0_1.html", script: "gen.js" },
        { title: "总排行", input: BASE_URL + "/rank/allvisit_0_0_0_1.html", script: "gen.js" },
        { title: "月排行", input: BASE_URL + "/rank/monthvisit_0_0_0_1.html", script: "gen.js" },
        { title: "周排行", input: BASE_URL + "/rank/weekvisit_0_0_0_1.html", script: "gen.js" },
        { title: "日排行", input: BASE_URL + "/rank/dayvisit_0_0_0_1.html", script: "gen.js" },
        { title: "总推荐", input: BASE_URL + "/rank/allvote_0_0_0_1.html", script: "gen.js" },
        { title: "总收藏", input: BASE_URL + "/rank/goodnum_0_0_0_1.html", script: "gen.js" },
        { title: "完本小说", input: BASE_URL + "/sort/lastupdate_0_0_2_1.html", script: "gen.js" }
    ]);
}
