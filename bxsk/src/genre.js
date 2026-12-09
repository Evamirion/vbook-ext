function execute() {
    return Response.success([
        { title: "长篇小说", input: "/booklist1", script: "list.js" },
        { title: "综合小说", input: "/booklist2", script: "list.js" },
        { title: "武侠小说", input: "/booklist3", script: "list.js" },
        { title: "历史小说", input: "/booklist4", script: "list.js" },
        { title: "都市小说", input: "/booklist5", script: "list.js" },
        { title: "玄幻小说", input: "/booklist6", script: "list.js" },
        { title: "女生小说", input: "/booklist7", script: "list.js" },
        { title: "其他小说", input: "/booklist8", script: "list.js" },
        { title: "现代网游", input: "/booklist9", script: "list.js" }
    ]);
}
