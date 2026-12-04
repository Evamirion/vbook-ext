function execute() {
    return Response.success([
        { title: "異世界〔恋愛〕 (Dị giới - Tình cảm)", input: "genre=101", script: "search.js" },
        { title: "現実世界〔恋愛〕 (Hiện thực - Tình cảm)", input: "genre=102", script: "search.js" },
        { title: "ハイファンタジー (High Fantasy)", input: "genre=201", script: "search.js" },
        { title: "ローファンタジー (Low Fantasy)", input: "genre=202", script: "search.js" },
        { title: "純文学 (Văn học thuần túy)", input: "genre=301", script: "search.js" },
        { title: "ヒューマンドラマ (Human Drama)", input: "genre=302", script: "search.js" },
        { title: "歴史 (Lịch sử)", input: "genre=303", script: "search.js" },
        { title: "推理 (Trinh thám)", input: "genre=304", script: "search.js" },
        { title: "ホラー (Kinh dị)", input: "genre=305", script: "search.js" },
        { title: "アクション (Hành động)", input: "genre=306", script: "search.js" },
        { title: "コメディー (Hài hước)", input: "genre=307", script: "search.js" },
        { title: "VRゲーム (Game VR)", input: "genre=401", script: "search.js" },
        { title: "宇宙 (Vũ trụ)", input: "genre=402", script: "search.js" },
        { title: "空想科学 (Khoa học viễn tưởng)", input: "genre=403", script: "search.js" },
        { title: "パニック (Thảm họa)", input: "genre=404", script: "search.js" },
        { title: "童話 (Cổ tích)", input: "genre=9901", script: "search.js" },
        { title: "詩 (Thơ)", input: "genre=9902", script: "search.js" },
        { title: "エッセイ (Tản văn)", input: "genre=9903", script: "search.js" },
        { title: "リプレイ (Replay)", input: "genre=9904", script: "search.js" },
        { title: "その他 (Khác)", input: "genre=9999", script: "search.js" },
        { title: "ノンジャンル (Phi thể loại)", input: "genre=9801", script: "search.js" }
    ]);
}
