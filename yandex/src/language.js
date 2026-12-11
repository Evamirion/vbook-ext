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
        { id: "vi", name: "Tiếng Việt" },
        { id: "zh", name: "Tiếng Trung" },
        { id: "en", name: "English" },
        { id: "ja", name: "Tiếng Nhật" },
        { id: "ko", name: "Tiếng Hàn" },
        { id: "th", name: "Tiếng Thái" },
        { id: "id", name: "Tiếng Indonesia" },
        { id: "fr", name: "Tiếng Pháp" },
        { id: "de", name: "Tiếng Đức" },
        { id: "es", name: "Tiếng Tây Ban Nha" },
        { id: "pt", name: "Tiếng Bồ Đào Nha" },
        { id: "ru", name: "Tiếng Nga" },
        { id: "it", name: "Tiếng Ý" },
        { id: "ar", name: "Tiếng Ả Rập" },
        { id: "hi", name: "Tiếng Hindi" },
        { id: "ms", name: "Tiếng Malaysia" },
        { id: "my", name: "Tiếng Myanmar" },
        { id: "km", name: "Tiếng Khmer" },
        { id: "lo", name: "Tiếng Lào" },
        { id: "uk", name: "Tiếng Ukraina" },
        { id: "tr", name: "Tiếng Thổ Nhĩ Kỳ" },
        { id: "pl", name: "Tiếng Ba Lan" },
        { id: "nl", name: "Tiếng Hà Lan" }
    ];
    if (isForceVietnamese()) {
        for (var i = 0; i < langs.length; i++) {
            if (langs[i].id !== "vi") {
                langs[i].type = "from";
            }
        }
    }
    return Response.success(langs);
}
