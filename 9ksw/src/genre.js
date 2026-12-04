function execute() {
    var BASE_URL = "https://9ksw.com";
    return Response.success([
        { title: "玄幻小说", input: BASE_URL + "/booklist1", script: "gen.js" },
        { title: "奇幻小说", input: BASE_URL + "/booklist2", script: "gen.js" },
        { title: "武侠小说", input: BASE_URL + "/booklist3", script: "gen.js" },
        { title: "都市小说", input: BASE_URL + "/booklist4", script: "gen.js" },
        { title: "历史小说", input: BASE_URL + "/booklist5", script: "gen.js" },
        { title: "军事小说", input: BASE_URL + "/booklist6", script: "gen.js" },
        { title: "悬疑小说", input: BASE_URL + "/booklist7", script: "gen.js" },
        { title: "游戏小说", input: BASE_URL + "/booklist8", script: "gen.js" },
        { title: "科幻小说", input: BASE_URL + "/booklist9", script: "gen.js" },
        { title: "体育小说", input: BASE_URL + "/booklist10", script: "gen.js" },
        { title: "古言小说", input: BASE_URL + "/booklist11", script: "gen.js" },
        { title: "现言小说", input: BASE_URL + "/booklist12", script: "gen.js" },
        { title: "幻言小说", input: BASE_URL + "/booklist13", script: "gen.js" },
        { title: "仙侠小说", input: BASE_URL + "/booklist14", script: "gen.js" },
        { title: "青春小说", input: BASE_URL + "/booklist15", script: "gen.js" },
        { title: "穿越小说", input: BASE_URL + "/booklist16", script: "gen.js" },
        { title: "女生小说", input: BASE_URL + "/booklist17", script: "gen.js" },
        { title: "其他小说", input: BASE_URL + "/booklist18", script: "gen.js" }
    ]);
}
