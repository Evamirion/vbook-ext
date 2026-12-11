function isForceVietnamese() {
    var val = "Bật";
    if (typeof FORCE_VIETNAMESE !== "undefined" && FORCE_VIETNAMESE !== null && String(FORCE_VIETNAMESE) !== "") {
        val = String(FORCE_VIETNAMESE);
    }
    var lower = val.toLowerCase();
    return lower !== "tắt" && lower !== "off" && lower !== "false" && lower !== "0";
}

function execute() {
    var langs = [
        { id: "vie", name: "Tiếng Việt" },
        { id: "zh", name: "Tiếng Trung (Giản thể)" },
        { id: "cht", name: "Tiếng Trung (Phồn thể)" },
        { id: "en", name: "English" },
        { id: "jp", name: "Tiếng Nhật" },
        { id: "kor", name: "Tiếng Hàn" },
        { id: "th", name: "Tiếng Thái" },
        { id: "id", name: "Tiếng Indonesia" },
        { id: "fra", name: "Tiếng Pháp" },
        { id: "de", name: "Tiếng Đức" },
        { id: "spa", name: "Tiếng Tây Ban Nha" },
        { id: "pt", name: "Tiếng Bồ Đào Nha" },
        { id: "ru", name: "Tiếng Nga" },
        { id: "it", name: "Tiếng Ý" },
        { id: "ara", name: "Tiếng Ả Rập" },
        { id: "hi", name: "Tiếng Hindi" },
        { id: "ms", name: "Tiếng Malaysia" }
    ];
    if (isForceVietnamese()) {
        for (var i = 0; i < langs.length; i++) {
            if (langs[i].id !== "vie") {
                langs[i].type = "from";
            }
        }
    }
    return Response.success(langs);
}
