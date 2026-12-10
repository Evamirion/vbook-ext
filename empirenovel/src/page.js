load("config.js");

function execute(url) {
    var baseNovel = resolveUrl(url).split("#")[0].split("?")[0].replace(/\/+$/, "");
    var m = baseNovel.match(/^(https?:\/\/[^\/]+\/novel\/[^\/]+)/i);
    if (m) baseNovel = m[1];

    var doc = fetchDoc(baseNovel);
    if (!doc) return Response.error("Không tải được mục lục (Cloudflare).");

    var maxPage = 1;
    var pgLinks = doc.select(".pagination a, a[href*='?page=']");
    for (var i = 0; i < pgLinks.size(); i++) {
        var href = pgLinks.get(i).attr("href");
        if (href) {
            var pm = String(href).match(/[?&]page=(\d+)/);
            if (pm) {
                var num = parseInt(pm[1], 10);
                if (num > maxPage) maxPage = num;
            }
        }
    }

    // Kiểm tra xem truyện có đánh số chương tuần tự /novel/slug/1..N không
    var chapLinks = doc.select("a.chapter_link");
    var nums = [];
    for (var j = 0; j < chapLinks.size(); j++) {
        var chHref = String(chapLinks.get(j).attr("href") || "").split("#")[0].split("?")[0].replace(/\/+$/, "");
        var cm = chHref.match(/\/novel\/[^\/]+\/(\d+)$/i);
        if (cm) {
            nums.push(parseInt(cm[1], 10));
        }
    }

    // Nếu truyện nhiều trang (> 5 trang) và URL chương đánh số tuần tự, tạo danh sách thẳng từ 1..maxNum để tránh Cloudflare chặn giữa chừng
    if (maxPage > 5 && nums.length >= 10 && nums.length === chapLinks.size()) {
        var maxNum = nums[0];
        for (var k = 1; k < nums.length; k++) {
            if (nums[k] > maxNum) maxNum = nums[k];
        }
        if (maxNum >= 30) {
            return Response.success([baseNovel + "?__synth=" + maxNum]);
        }
    }

    var pages = [];
    for (var p = maxPage; p >= 2; p--) {
        pages.push(baseNovel + "?page=" + p);
    }
    pages.push(baseNovel);
    return Response.success(pages);
}
