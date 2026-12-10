function execute() {
    return Response.success([
        { title: "Latest Releases", input: "/", script: "gen.js" },
        { title: "Light Novels", input: "/novels-list", script: "gen.js" },
        { title: "Action", input: "/novels-list?category=action", script: "gen.js" },
        { title: "Martial Arts", input: "/novels-list?category=martial-arts", script: "gen.js" },
        { title: "Romance", input: "/novels-list?category=romance", script: "gen.js" },
        { title: "Sport", input: "/novels-list?category=sports", script: "gen.js" }
    ]);
}
