load('config.js');
function execute(url, page) {
    var target = page ? page : url;
    if (!target) target = "/latest";
    var doc = fetchDoc(target);
    if (!doc) return Response.error("Không tải được danh sách");
    return parseBookList(doc);
}
