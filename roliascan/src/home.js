function execute() {
    return Response.success([
        { title: "Latest Updates", input: "sort=post_desc", script: "search.js" },
        { title: "Popular", input: "sort=popular_desc", script: "search.js" },
        { title: "New Releases", input: "sort=release_desc", script: "search.js" },
        { title: "Completed", input: "status=Completed&sort=popular_desc", script: "search.js" },
        { title: "Manga", input: "type=Manga&sort=popular_desc", script: "search.js" },
        { title: "Manhwa", input: "type=Manhwa&sort=popular_desc", script: "search.js" },
        { title: "Manhua", input: "type=Manhua&sort=popular_desc", script: "search.js" },
        { title: "Title A-Z", input: "sort=title_asc", script: "search.js" }
    ]);
}
