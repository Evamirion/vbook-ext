var YANDEX_API = "https://translate.yandex.net/api/v1/tr.json";
var YANDEX_UA = "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
var UCID_KEY = "yandex_ucid_v1";

function isSettingEnabled(key, legacyVal, defaultEnabled) {
    var defStr = defaultEnabled === false ? "Tắt" : "Bật";
    var val = defStr;
    if (legacyVal !== undefined && legacyVal !== null && String(legacyVal) !== "") {
        val = String(legacyVal);
    } else if (typeof localConfig !== "undefined" && localConfig.getItem) {
        var v = localConfig.getItem(key, defStr);
        if (v !== null && v !== undefined && String(v) !== "") val = String(v);
    }
    var lower = val.toLowerCase();
    return lower !== "tắt" && lower !== "off" && lower !== "false" && lower !== "0";
}

function isBookNamesEnabled() {
    return isSettingEnabled("USE_BOOK_NAMES", typeof USE_BOOK_NAMES !== "undefined" ? USE_BOOK_NAMES : undefined, true);
}

function isBookVietPhraseEnabled() {
    return isSettingEnabled("USE_BOOK_VIETPHRASE", typeof USE_BOOK_VIETPHRASE !== "undefined" ? USE_BOOK_VIETPHRASE : undefined, true);
}

function isCommonNamesEnabled() {
    return isSettingEnabled("USE_COMMON_NAMES", typeof USE_COMMON_NAMES !== "undefined" ? USE_COMMON_NAMES : undefined, true);
}

function isQtDictEnabled() {
    return isSettingEnabled("USE_QT_DICT", typeof USE_QT_DICT !== "undefined" ? USE_QT_DICT : undefined, false);
}

function isForceVietnameseEnabled() {
    return isSettingEnabled("FORCE_VIETNAMESE", typeof FORCE_VIETNAMESE !== "undefined" ? FORCE_VIETNAMESE : undefined, true);
}

function firstMeaning(val) {
    var s = String(val).trim();
    var slash = s.indexOf("/");
    if (slash !== -1) {
        var head = s.substring(0, slash).trim();
        if (head.length > 0) return head;
    }
    return s;
}

function collectBookAnchors(sourceText) {
    var useNames = isBookNamesEnabled();
    var useVp = isBookVietPhraseEnabled();
    var useCommonNames = isCommonNamesEnabled();
    var useQtDict = isQtDictEnabled();
    if (!useNames && !useVp && !useCommonNames && !useQtDict) return [];
    var merged = {};

    if ((useCommonNames || useQtDict) && sourceText && typeof Qt !== "undefined" && Qt.translate && /[\u4e00-\u9fff]/.test(sourceText)) {
        try {
            var lines = String(sourceText).split("\n");
            for (var li = 0; li < lines.length; li++) {
                var line = lines[li];
                if (!line || !/[\u4e00-\u9fff]/.test(line)) continue;
                var qtRes = Qt.translate(line, "vp");
                if (qtRes && qtRes.translateText && qtRes.segments && qtRes.segments.length) {
                    var tText = String(qtRes.translateText);
                    for (var si = 0; si < qtRes.segments.length; si++) {
                        var seg = qtRes.segments[si];
                        var isNameSeg = (seg.type === 2 && useCommonNames);
                        var isVpSeg = (seg.type === 1 && useQtDict);
                        if (!isNameSeg && !isVpSeg) continue;
                        var srcWord = line.substr(seg.srcStart, seg.srcLen);
                        var transWord = firstMeaning(tText.substr(seg.transStart, seg.transLen));
                        if (srcWord && srcWord.length >= 2 && /[\u4e00-\u9fff]/.test(srcWord) && transWord) {
                            if (isNameSeg || !merged[srcWord]) {
                                merged[srcWord] = transWord;
                            }
                        }
                    }
                }
            }
        } catch (e) {}
    }

    if (typeof localBook !== "undefined" && localBook) {
        if (useVp) {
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
        }
        if (useNames) {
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
        }
    }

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
    var entries = collectBookAnchors(text);
    if (entries.length === 0) {
        return { text: text, map: null };
    }
    var out = text;
    var map = {};
    var idx = 0;
    for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        if (out.indexOf(entry.key) !== -1) {
            var token = "Zxq" + pad3(idx);
            idx++;
            map["ZXQ" + pad3(idx)] = entry.val;
            out = out.split(entry.key).join(" " + token + " ");
        }
    }
    if (idx === 0) {
        return { text: text, map: null };
    }
    out = out.replace(/[ \t]{2,}/g, " ");
    return { text: out, map: map };
}

function capitalizeFirst(s) {
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
}

function restoreNamePlaceholders(text, map) {
    if (!map) return text;
    var s = String(text);
    // Hạ chữ hoa của từ đứng ngay sau neo (cả đầu câu lẫn giữa câu nếu không phải tên riêng nhiều từ)
    s = s.replace(/(^|[.!?\n][ \t]*|["'\u201C\u2018\u00AB\u2014\u2013\-][ \t]*|[a-z\u00e0-\u1ef9][ \t]+)?([zZ][xX][qQ]\d{3,})([ \t]*[:,\-\u2014]?[ \t]*)([A-Z\u00C0-\u1EF8])([a-z\u00E0-\u1EF9]+)(?![ \t]+[A-Z\u00C0-\u1EF8])/g, function (m, prefix, tok, sep, firstCh, rest) {
        var space = sep ? sep : " ";
        return (prefix || "") + tok + space + firstCh.toLowerCase() + rest;
    });
    // Khôi phục neo, viết hoa chữ đầu nếu neo là VietPhrase viết thường đứng đầu câu
    s = s.replace(/(^|[.!?\n][ \t]*|["'\u201C\u2018\u00AB\u2014\u2013\-][ \t]*)?( ?)([zZ][xX][qQ](\d{3,}))( ?)/g, function (match, sentStart, leftSp, tok, num, rightSp) {
        var key = "ZXQ" + num;
        if (Object.prototype.hasOwnProperty.call(map, key)) {
            var val = map[key];
            if (sentStart) {
                val = capitalizeFirst(val);
            }
            return (sentStart || "") + (leftSp || "") + val + (rightSp || "");
        }
        return match;
    });
    return s.replace(/[ \t]{2,}/g, " ");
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

var ACRONYM_WHITELIST = /^(OK|TV|ID|AI|UI|UX|PC|HP|MP|XP|SP|AP|AD|VIP|NPC|MVP|DNA|RNA|CEO|CTO|CFO|COO|USA|UK|EU|UN|FBI|CIA|KGB|USB|PDF|API|URL|URI|HTML|CSS|JS|CPU|GPU|RAM|ROM|SSD|HDD|LED|LCD|GPS|SMS|MMS|ATM|SIM|PIN|SOS|UFO|RPG|FPS|MMO|PVP|PVE|GM|PM|AM|KG|KM|CM|MM|ML|I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV|XX)$/;

function postprocessText(text) {
    var s = String(text);
    s = s.replace(/([A-Za-z\u00C0-\u1EF9])([.!?;:])([A-Za-z\u00C0-\u1EF9])/g, "$1$2 $3");
    // Hạ các từ bị viết HOA TOÀN BỘ bất thường trong câu có chữ thường (vd: MỘT CHIẾC, CỦA, ĐỘNG, VỚI)
    if (/[a-z]/.test(s) || s !== s.toUpperCase()) {
        s = s.replace(/(^|[.!?][ \t]*["'\u201C\u2018\u00AB]?[ \t]*|[^A-Za-z0-9\u00C0-\u1EF9])([A-Za-z\u00C0-\u1EF9]{2,})(?=$|[^A-Za-z0-9\u00C0-\u1EF9])/g, function (m, pre, w, offset) {
            if (w !== w.toUpperCase() || w === w.toLowerCase() || ACRONYM_WHITELIST.test(w)) {
                return m;
            }
            var isStart = (offset === 0 && pre === "") ||
                /[.!?][ \t]*["'\u201C\u2018\u00AB]?[ \t]*$/.test(pre) ||
                (offset === 0 && /^[ \t]*["'\u201C\u2018\u00AB\u2014\u2013\-][ \t]*$/.test(pre));
            if (isStart) {
                return pre + w.charAt(0) + w.slice(1).toLowerCase();
            }
            return pre + w.toLowerCase();
        });
    }
    // Hạ viết hoa bất thường của các từ nối/giới từ/đại từ tiếng Việt đứng giữa câu (kể cả ngay sau neo Zxq000)
    s = s.replace(/((?:[a-z\u00E0-\u1EF9]|[zZ][xX][qQ]\d{3,})[, \t]+)(V\u00E0|Cho|\u1EDE|C\u1EE7a|V\u1EDBi|Trong|T\u1EEB|\u0110\u1EBFn|V\u1EC1|L\u00E0|B\u1ECB|\u0110\u01B0\u1EE3c|\u0110\u00E3|\u0110ang|S\u1EBD|Nh\u01B0ng|M\u00E0|V\u00EC|N\u1EBFu|Th\u00EC|Hay|Ho\u1EB7c|M\u1ED9t|Hai|Ba|Kh\u00F4ng|C\u00F3|Ch\u01B0a|R\u1ED3i|M\u1EDBi|C\u0169ng|\u0110\u1EC1u|R\u1EA5t|Qu\u00E1|L\u1EAFm|Ch\u1EC9|C\u1EA3|M\u1ED7i|M\u1ECDi|C\u00E1c|Nh\u1EEFng|N\u00E0y|\u0110\u00F3|Kia|\u1EA4y|\u0110\u1EC3|B\u1EDFi|Do|Theo|Qua|L\u1EA1i|Ra|V\u00E0o|Sang|T\u1EDBi|T\u1EA1i|B\u1EB1ng|Nh\u01B0|H\u01A1n|Nh\u1EA5t|Khi|N\u00EAn|V\u1EABn|C\u00F2n|S\u1EAFp|V\u1EEBa|T\u1EEBng|Ph\u1EA3i|C\u1EA7n|Mu\u1ED1n|Bi\u1EBFt|Th\u1EA5y|Nghe|N\u00F3i|L\u00E0m|\u0110i|L\u00EAn|Xu\u1ED1ng|Tr\u00EAn|D\u01B0\u1EDBi|Tr\u01B0\u1EDBc|Sau|Ngo\u00E0i|Gi\u1EEFa|B\u00EAn|C\u1EA1nh|G\u1EA7n|Xa)(?=[ \t,;:.!?]|$)/g, function (m, pre, w) {
        return pre + w.charAt(0).toLowerCase() + w.slice(1);
    });
    // Hạ từ đơn có dấu tiếng Việt bị viết hoa đầu bất thường sau từ viết thường (không chạm tên riêng nhiều từ)
    s = s.replace(/(^|[ \t,(])([a-z\u00E0-\u1EF9]+[ \t]+)([A-Z\u00C0-\u1EF8][a-z\u00E0-\u1EF9]+)(?=$|[ \t,;:.!?](?![ \t]*[A-Z\u00C0-\u1EF8]))/g, function (m, p0, prevWord, w) {
        if (!/^[zZ][xX][qQ]\d+/.test(w) && /[\u00C0-\u1EF9]/.test(w) && w.charAt(0) === w.charAt(0).toUpperCase() && w.charAt(0) !== w.charAt(0).toLowerCase()) {
            return p0 + prevWord + w.charAt(0).toLowerCase() + w.slice(1);
        }
        return m;
    });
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
    if (isForceVietnameseEnabled() && (!to || /^(auto|auto-detect|en|eng|en-us|en-gb)$/i.test(String(to).trim()))) {
        toLang = "vi";
    }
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
