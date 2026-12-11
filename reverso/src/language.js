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
        { id: "chi", name: "Tiếng Trung" },
        { id: "eng", name: "English" },
        { id: "jpn", name: "Tiếng Nhật" },
        { id: "kor", name: "Tiếng Hàn" },
        { id: "tha", name: "Tiếng Thái" },
        { id: "fre", name: "Tiếng Pháp" },
        { id: "ger", name: "Tiếng Đức" },
        { id: "spa", name: "Tiếng Tây Ban Nha" },
        { id: "por", name: "Tiếng Bồ Đào Nha" },
        { id: "rus", name: "Tiếng Nga" },
        { id: "ita", name: "Tiếng Ý" },
        { id: "ara", name: "Tiếng Ả Rập" },
        { id: "hin", name: "Tiếng Hindi" },
        { id: "pol", name: "Tiếng Ba Lan" },
        { id: "tur", name: "Tiếng Thổ Nhĩ Kỳ" },
        { id: "ukr", name: "Tiếng Ukraina" },
        { id: "rum", name: "Tiếng Romania" },
        { id: "cze", name: "Tiếng Séc" },
        { id: "dan", name: "Tiếng Đan Mạch" },
        { id: "swe", name: "Tiếng Thụy Điển" },
        { id: "hun", name: "Tiếng Hungary" },
        { id: "gre", name: "Tiếng Hy Lạp" },
        { id: "heb", name: "Tiếng Do Thái" },
        { id: "per", name: "Tiếng Ba Tư" },
        { id: "slo", name: "Tiếng Slovakia" },
        { id: "cat", name: "Tiếng Catalan" }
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
