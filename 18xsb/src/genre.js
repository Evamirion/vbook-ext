function execute() {
    var BASE_URL = "https://18xsb.com";
    return Response.success([
        { title: "玄幻奇幻", input: BASE_URL + "/sort/1/1/", script: "gen.js" },
        { title: "武侠仙侠", input: BASE_URL + "/sort/2/1/", script: "gen.js" },
        { title: "都市青春", input: BASE_URL + "/sort/3/1/", script: "gen.js" },
        { title: "科幻悬疑", input: BASE_URL + "/sort/4/1/", script: "gen.js" },
        { title: "穿越历史", input: BASE_URL + "/sort/5/1/", script: "gen.js" },
        { title: "耽美纯情", input: BASE_URL + "/sort/6/1/", script: "gen.js" },
        { title: "游戏竞技", input: BASE_URL + "/sort/7/1/", script: "gen.js" },
        { title: "精品其他", input: BASE_URL + "/sort/8/1/", script: "gen.js" },
        { title: "午夜", input: BASE_URL + "/sort/9/1/", script: "gen.js" }
    ]);
}
