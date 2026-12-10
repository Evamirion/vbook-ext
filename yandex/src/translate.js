var YANDEX_API = "https://translate.yandex.net/api/v1/tr.json";
var YANDEX_UA = "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
var UCID_KEY = "yandex_ucid_v1";

function firstMeaning(val) {
    var s = String(val).trim();
    var slash = s.indexOf("/");
    if (slash !== -1) {
        var head = s.substring(0, slash).trim();
        if (head.length > 0) return head;
    }
    return s;
}

function collectBookAnchors() {
    var merged = {};
    if (typeof localBook === "undefined" || !localBook) return [];
    try {
        if (localBook.getQtVietPhrases) {
            var vp = localBook.getQtVietPhrases();
            if (vp) {
                for (var k0 in vp) {
                    if (Object.prototype.hasOwnProperty.call(vp, k0) && vp[k0]) {
                        merged[k0] = firstMeaning(vp[k0]);
                    }
                }
            }
        }
    } catch (e) {}
    try {
        if (localBook.getQtNames) {
            var qtNames = localBook.getQtNames();
            if (qtNames) {
                for (var k1 in qtNames) {
                    if (Object.prototype.hasOwnProperty.call(qtNames, k1) && qtNames[k1]) {
                        merged[k1] = firstMeaning(qtNames[k1]);
                    }
                }
            }
        }
    } catch (e) {}
    try {
        if (localBook.getNames) {
            var bookNames = localBook.getNames();
            if (bookNames) {
                for (var k2 in bookNames) {
                    if (Object.prototype.hasOwnProperty.call(bookNames, k2) && bookNames[k2]) {
                        merged[k2] = firstMeaning(bookNames[k2]);
                    }
                }
            }
        }
    } catch (e) {}

    var entries = [];
    for (var key in merged) {
        if (Object.prototype.hasOwnProperty.call(merged, key)) {
            if (key.length >= 2 && /[\u4e00-\u9fff]/.test(key) && merged[key]) {
                entries.push({ key: key, val: merged[key] });
            }
        }
    }
    entries.sort(function (a, b) {
        return b.key.length - a.key.length;
    });
    return entries;
}

function pad3(num) {
    var s = String(num);
    while (s.length < 3) s = "0" + s;
    return s;
}

function applyNamePlaceholders(text) {
    var entries = collectBookAnchors();
    if (entries.length === 0) {
        return { text: text, map: null };
    }
    var out = text;
    var map = {};
    var idx = 0;
    for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        if (out.indexOf(entry.key) !== -1) {
            var token = "ZXQ" + pad3(idx);
            idx++;
            map[token] = entry.val;
            out = out.split(entry.key).join(" " + token + " ");
        }
    }
    if (idx === 0) {
        return { text: text, map: null };
    }
    out = out.replace(/[ \t]{2,}/g, " ");
    return { text: out, map: map };
}

function restoreNamePlaceholders(text, map) {
    if (!map) return text;
    return String(text).replace(/ ?zxq(\d{3,}) ?/gi, function (match, num) {
        var key = "ZXQ" + num;
        if (Object.prototype.hasOwnProperty.call(map, key)) {
            var leftSpace = match.charAt(0) === " " ? " " : "";
            var rightSpace = match.charAt(match.length - 1) === " " ? " " : "";
            return leftSpace + map[key] + rightSpace;
        }
        return match;
    }).replace(/[ \t]{2,}/g, " ");
}

function randomHex32() {
    var chars = "0123456789abcdef";
    var out = "";
    for (var i = 0; i < 32; i++) {
        out += chars.charAt(Math.floor(Math.random() * 16));
    }
    return out;
}

function getUcid() {
    if (typeof cacheStorage !== "undefined") {
        var cached = cacheStorage.getItem(UCID_KEY);
        if (cached && cached.length === 32) {
            return cached;
        }
    }
    var ucid = randomHex32();
    if (typeof cacheStorage !== "undefined") {
        try {
            cacheStorage.setItem(UCID_KEY, ucid);
        } catch (e) {}
    }
    return ucid;
}

function normalizeLang(lang) {
    if (!lang || lang === "auto" || lang === "auto-detect") {
        return "";
    }
    var lower = String(lang).toLowerCase();
    if (lower === "zh-cn" || lower === "zh-hans" || lower === "zh-tw" || lower === "zh-hk" || lower === "zh-hant") {
        return "zh";
    }
    if (lower === "in") {
        return "id";
    }
    if (lower === "iw") {
        return "he";
    }
    return lang;
}

function splitParagraphToSentences(line) {
    var marked = line.replace(/([\u3002\uff01\uff1f]+)/g, "$1\n");
    marked = marked.replace(/([.!?]+)(?=\s*[^\s\d])/g, "$1\n");
    var raw = marked.split("\n");
    var out = [];
    for (var i = 0; i < raw.length; i++) {
        var s = raw[i].trim();
        if (s.length > 0) {
            out.push(s);
        }
    }
    return out;
}

function postprocessText(text) {
    var s = String(text);
    s = s.replace(/([A-Za-z\u00C0-\u1EF9])([.!?;:])([A-Za-z\u00C0-\u1EF9])/g, "$1$2 $3");
    return s;
}

function detectLang(sample, ucid) {
    var res = fetch(YANDEX_API + "/detect", {
        method: "POST",
        headers: {
            "User-Agent": YANDEX_UA,
            "Content-Type": "application/x-www-form-urlencoded;charset=utf-8"
        },
        queries: {
            srv: "android",
            ucid: ucid
        },
        body: {
            text: sample.substring(0, 400)
        }
    });
    if (!res || !res.ok) return "";
    try {
        var data = res.json();
        if (data && data.code === 200 && data.lang) {
            return data.lang;
        }
    } catch (e) {}
    return "";
}

function translateBatch(sentences, fromLang, toLang, ucid, retriedDetect) {
    var langPair = fromLang ? (fromLang + "-" + toLang) : toLang;
    var parts = [];
    for (var i = 0; i < sentences.length; i++) {
        parts.push("text=" + encodeURIComponent(sentences[i]));
    }
    var formBody = parts.join("&");

    var res = fetch(YANDEX_API + "/translate", {
        method: "POST",
        headers: {
            "User-Agent": YANDEX_UA,
            "Content-Type": "application/x-www-form-urlencoded;charset=utf-8"
        },
        queries: {
            srv: "android",
            ucid: ucid,
            lang: langPair,
            format: "text"
        },
        body: formBody
    });

    if (!res) {
        return { error: "Không kết nối được tới Yandex Translate." };
    }

    var data = null;
    try {
        data = res.json();
    } catch (e) {
        data = null;
    }

    if (res.ok && data && data.code === 200 && data.text && data.text.length > 0) {
        return { texts: data.text };
    }

    if (!fromLang && !retriedDetect) {
        var detected = detectLang(sentences[0], ucid);
        if (detected) {
            return translateBatch(sentences, detected, toLang, ucid, true);
        }
    }

    var errMsg = "Yandex Translate trả về lỗi";
    if (data && data.message) {
        errMsg += ": " + data.message;
    } else if (res.status) {
        errMsg += " HTTP " + res.status;
    }
    return { error: errMsg };
}

function execute(text, from, to, source, model, style) {
    if (!text) {
        return Response.success("");
    }
    var fromLang = normalizeLang(from);
    var toLang = normalizeLang(to) || "vi";
    var ucid = getUcid();

    var prep = applyNamePlaceholders(String(text));
    var lines = prep.text.split("\n");
    var lineSentences = [];
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (!line || line.trim().length === 0) {
            lineSentences.push([]);
        } else {
            lineSentences.push(splitParagraphToSentences(line));
        }
    }

    var translatedLines = [];
    for (var p = 0; p < lineSentences.length; p++) {
        translatedLines.push("");
    }

    var batchSents = [];
    var batchLineIdx = [];
    var batchCharLen = 0;

    function flushBatch() {
        if (batchSents.length === 0) return null;
        var res = translateBatch(batchSents, fromLang, toLang, ucid, false);
        if (res.error) return res.error;

        var outTexts = res.texts;
        if (outTexts.length === batchSents.length) {
            for (var k = 0; k < outTexts.length; k++) {
                var idx = batchLineIdx[k];
                var piece = postprocessText(outTexts[k].trim());
                translatedLines[idx] = translatedLines[idx] ? (translatedLines[idx] + " " + piece) : piece;
            }
        } else {
            var joined = postprocessText(outTexts.join(" ").trim());
            var firstIdx = batchLineIdx[0];
            translatedLines[firstIdx] = translatedLines[firstIdx] ? (translatedLines[firstIdx] + " " + joined) : joined;
        }
        batchSents = [];
        batchLineIdx = [];
        batchCharLen = 0;
        return null;
    }

    for (var l = 0; l < lineSentences.length; l++) {
        var sents = lineSentences[l];
        for (var s = 0; s < sents.length; s++) {
            var sent = sents[s];
            if (batchSents.length > 0 && (batchCharLen + sent.length > 3500 || batchSents.length >= 40)) {
                var err = flushBatch();
                if (err) return Response.error(err);
            }
            batchSents.push(sent);
            batchLineIdx.push(l);
            batchCharLen += sent.length;
        }
    }

    var lastErr = flushBatch();
    if (lastErr) return Response.error(lastErr);

    return Response.success(restoreNamePlaceholders(translatedLines.join("\n"), prep.map));
}
