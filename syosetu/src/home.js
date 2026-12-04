function execute() {
    return Response.success([
        { title: "Xếp hạng ngày", input: "order=dailypoint", script: "search.js" },
        { title: "Xếp hạng tuần", input: "order=weeklypoint", script: "search.js" },
        { title: "Xếp hạng tháng", input: "order=monthlypoint", script: "search.js" },
        { title: "Xếp hạng quý", input: "order=quarterpoint", script: "search.js" },
        { title: "Xếp hạng năm", input: "order=yearlypoint", script: "search.js" },
        { title: "Tổng điểm cao", input: "order=hyoka", script: "search.js" },
        { title: "Nhiều bookmark", input: "order=favnovelcnt", script: "search.js" },
        { title: "Mới cập nhật", input: "order=new", script: "search.js" }
    ]);
}
