var REVERSO_API = "https://api.reverso.net/translate/v1/translation";
var REVERSO_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function normalizeLang(lang) {
    if (!lang || lang === "auto" || lang === "auto-detect") {
        return "";
    }
    var lower = String(lang).toLowerCase();
    var map = {
        "vi": "vie",
        "zh": "chi",
        "zh-cn": "chi",
        "zh-hans": "chi",
        "zh-tw": "chi",
        "zh-hk": "chi",
        "zh-hant": "chi",
        "en": "eng",
        "ja": "jpn",
        "ko": "kor",
        "th": "tha",
        "fr": "fre",
        "de": "ger",
        "es": "spa",
        "pt": "por",
        "ru": "rus",
        "it": "ita",
        "ar": "ara",
        "hi": "hin",
        "pl": "pol",
        "tr": "tur",
        "uk": "ukr",
        "ro": "rum",
        "cs": "cze",
        "da": "dan",
        "sv": "swe",
        "hu": "hun",
        "el": "gre",
        "he": "heb",
        "fa": "per",
        "sk": "slo",
        "ca": "cat"
    };
    return map[lower] || lang;
}

function guessSourceLang(text, toLang) {
    if (/[\u4e00-\u9fff]/.test(text) && toLang !== "chi") {
        return "chi";
    }
    if (/[\u3040-\u30ff]/.test(text) && toLang !== "jpn") {
        return "jpn";
    }
    if (/[\uac00-\ud7af]/.test(text) && toLang !== "kor") {
        return "kor";
    }
    return toLang === "eng" ? "chi" : "eng";
}

function translateChunk(chunk, fromLang, toLang, autoDetect) {
    var src = fromLang || guessSourceLang(chunk, toLang);
    var payload = {
        format: "text",
        from: src,
        to: toLang,
        input: chunk,
        options: {
            sentenceSplitter: true,
            origin: "translation.web",
            contextResults: false,
            languageDetection: autoDetect
        }
    };

    var res = fetch(REVERSO_API, {
        method: "POST",
        headers: {
            "User-Agent": REVERSO_UA,
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": "en-US,en;q=0.9",
            "Content-Type": "application/json",
            "X-Reverso-Origin": "translation.web",
            "Origin": "https://www.reverso.net",
            "Referer": "https://www.reverso.net/"
        },
        body: JSON.stringify(payload)
    });

    if (!res) {
        return { error: "Không kết nối được tới Reverso." };
    }

    if (res.status === 429) {
        return { error: "Reverso đang giới hạn tần suất (HTTP 429). Hãy thử lại sau ít phút." };
    }

    if (!res.ok) {
        return { error: "Reverso trả về lỗi HTTP " + res.status };
    }

    var data = null;
    try {
        data = res.json();
    } catch (e) {
        data = null;
    }

    if (data && data.translation && data.translation.length > 0) {
        return { text: data.translation.join("\n") };
    }

    return { error: "Không đọc được kết quả dịch từ Reverso." };
}

function splitText(text, maxLen) {
    if (text.length <= maxLen) {
        return [text];
    }
    var lines = text.split("\n");
    var chunks = [];
    var current = "";
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (line.length > maxLen) {
            if (current.length > 0) {
                chunks.push(current);
                current = "";
            }
            for (var j = 0; j < line.length; j += maxLen) {
                chunks.push(line.substring(j, j + maxLen));
            }
        } else if (current.length === 0) {
            current = line;
        } else if (current.length + 1 + line.length <= maxLen) {
            current = current + "\n" + line;
        } else {
            chunks.push(current);
            current = line;
        }
    }
    if (current.length > 0) {
        chunks.push(current);
    }
    return chunks;
}

function execute(text, from, to, source, model, style) {
    if (!text) {
        return Response.success("");
    }
    var fromLang = normalizeLang(from);
    var toLang = normalizeLang(to) || "vie";
    var autoDetect = !fromLang;
    var chunks = splitText(String(text), 1800);
    var out = [];

    for (var i = 0; i < chunks.length; i++) {
        var chunk = chunks[i];
        if (!chunk) {
            out.push("");
            continue;
        }
        var res = translateChunk(chunk, fromLang, toLang, autoDetect);
        if (res.error) {
            return Response.error(res.error);
        }
        out.push(res.text);
    }

    return Response.success(out.join("\n"));
}
