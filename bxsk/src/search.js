load('config.js');
function execute(key, page) {
    var target = page
        ? page
        : "/e/search/index.php?keyboard=" + encodeURIComponent(key || "") + "&show=title,writer,byr&searchget=1";
    var doc = fetchDoc(target);
    if (!doc) return Response.error("Không tìm kiếm được");
    return parseBookList(doc);
}
