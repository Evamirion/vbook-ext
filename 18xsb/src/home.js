function execute() {
    var BASE_URL = "https://18xsb.com";
    return Response.success([
        { title: "最近更新", input: BASE_URL + "/#gengxin", script: "gen.js" },
        { title: "热门推荐", input: BASE_URL + "/#fengtui", script: "gen.js" },
        { title: "最新小说", input: BASE_URL + "/#zuixin", script: "gen.js" },
        { title: "阅读排行", input: BASE_URL + "/#fengyou", script: "gen.js" },
        { title: "全部书库", input: BASE_URL + "/sort/", script: "gen.js" },
        { title: "全本小说", input: BASE_URL + "/quanben/sort/", script: "gen.js" }
    ]);
}
