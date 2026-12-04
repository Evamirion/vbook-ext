function execute() {
    var BASE_URL = "https://m.niepo.net";
    return Response.success([
        { title: "玄幻魔法", input: BASE_URL + "/sort/1_1.html", script: "gen.js" },
        { title: "武侠修真", input: BASE_URL + "/sort/2_1.html", script: "gen.js" },
        { title: "都市言情", input: BASE_URL + "/sort/3_1.html", script: "gen.js" },
        { title: "军事历史", input: BASE_URL + "/sort/4_1.html", script: "gen.js" },
        { title: "侦探科幻", input: BASE_URL + "/sort/5_1.html", script: "gen.js" },
        { title: "网游动漫", input: BASE_URL + "/sort/6_1.html", script: "gen.js" },
        { title: "灵异耽美", input: BASE_URL + "/sort/7_1.html", script: "gen.js" },
        { title: "其他小说", input: BASE_URL + "/sort/8_1.html", script: "gen.js" }
    ]);
}
