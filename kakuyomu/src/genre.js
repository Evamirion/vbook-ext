function execute() {
    return Response.success([
        { title: "Tổng hợp (総合)", input: "/rankings/all/weekly", script: "search.js" },
        { title: "異世界ファンタジー (Fantasy dị giới)", input: "/rankings/fantasy/weekly", script: "search.js" },
        { title: "現代ファンタジー (Fantasy hiện đại)", input: "/rankings/action/weekly", script: "search.js" },
        { title: "SF (Khoa học viễn tưởng)", input: "/rankings/sf/weekly", script: "search.js" },
        { title: "恋愛 (Tình cảm)", input: "/rankings/love_story/weekly", script: "search.js" },
        { title: "ラブコメ (Hài lãng mạn)", input: "/rankings/romance/weekly", script: "search.js" },
        { title: "現代ドラマ (Drama hiện đại)", input: "/rankings/drama/weekly", script: "search.js" },
        { title: "ホラー (Kinh dị)", input: "/rankings/horror/weekly", script: "search.js" },
        { title: "ミステリー (Trinh thám)", input: "/rankings/mystery/weekly", script: "search.js" },
        { title: "歴史・時代・伝奇 (Lịch sử)", input: "/rankings/history/weekly", script: "search.js" },
        { title: "エッセイ・ノンフィクション (Tản văn)", input: "/rankings/criticism/weekly", script: "search.js" },
        { title: "創作論・評論・その他 (Khác)", input: "/rankings/others/weekly", script: "search.js" }
    ]);
}
