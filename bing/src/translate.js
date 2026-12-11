var BING_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";
var CACHE_KEY = "bing_translator_auth_v1";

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

function capitalizeFirst(s) {
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
}

function restoreNamePlaceholders(text, map) {
    if (!map) return text;
    var s = String(text);
    // Hạ chữ hoa của từ đứng ngay sau neo ở đầu câu (kể cả khi máy dịch bỏ cách hoặc thêm dấu : , -)
    s = s.replace(/(^|[.!?\n][ \t]*|["'\u201C\u2018\u00AB\u2014\u2013\-][ \t]*)([zZ][xX][qQ]\d{3,})([ \t]*[:,\-\u2014]?[ \t]*)([A-Z\u00C0-\u1EF8])([a-z\u00E0-\u1EF9]+)(?![ \t]+[A-Z\u00C0-\u1EF8])/g, function (m, prefix, tok, sep, firstCh, rest) {
        var space = sep ? sep : " ";
        return prefix + tok + space + firstCh.toLowerCase() + rest;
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

function normalizeLang(lang, isSource) {
    if (!lang || lang === "auto") {
        return isSource ? "auto-detect" : "vi";
    }
    var lower = String(lang).toLowerCase();
    if (lower === "zh" || lower === "zh-cn" || lower === "zh-hans") {
        return "zh-Hans";
    }
    if (lower === "zh-tw" || lower === "zh-hk" || lower === "zh-hant") {
        return "zh-Hant";
    }
    return lang;
}

function getCachedAuth() {
    if (typeof cacheStorage === "undefined") return null;
    var raw = cacheStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    try {
        var auth = JSON.parse(raw);
        if (auth && auth.token && auth.key && auth.ig && auth.expiresAt) {
            if (Date.now() < auth.expiresAt - 300000) {
                return auth;
            }
        }
    } catch (e) {}
    return null;
}

function clearCachedAuth() {
    if (typeof cacheStorage !== "undefined") {
        cacheStorage.removeItem(CACHE_KEY);
    }
}

function fetchBingAuth() {
    var res = fetch("https://www.bing.com/translator", {
        method: "GET",
        headers: {
            "User-Agent": BING_UA,
            "Accept-Language": "en-US,en;q=0.9"
        }
    });
    if (!res || !res.ok) {
        return null;
    }
    var html = res.text();
    if (!html) {
        return null;
    }

    var finalUrl = res.url || "https://www.bing.com/translator";
    var baseIdx = finalUrl.indexOf("/translator");
    var baseUrl = baseIdx > 0 ? finalUrl.substring(0, baseIdx) : "https://www.bing.com";

    var igMatch = html.match(/IG\s*:\s*"([A-Fa-f0-9]+)"/);
    var iidMatch = html.match(/data-iid\s*=\s*"([^"]+)"/);
    var abuseMatch = html.match(/params_AbusePreventionHelper\s*=\s*\[\s*(\d+)\s*,\s*"([^"]+)"\s*,\s*(\d+)\s*\]/);

    if (!igMatch || !abuseMatch) {
        return null;
    }

    var ttlMs = parseInt(abuseMatch[3], 10);
    if (isNaN(ttlMs) || ttlMs <= 0) {
        ttlMs = 3600000;
    }

    var auth = {
        baseUrl: baseUrl,
        ig: igMatch[1],
        iid: iidMatch ? iidMatch[1] : "translator.5023",
        key: abuseMatch[1],
        token: abuseMatch[2],
        expiresAt: Date.now() + ttlMs
    };

    if (typeof cacheStorage !== "undefined") {
        try {
            cacheStorage.setItem(CACHE_KEY, JSON.stringify(auth));
        } catch (e) {}
    }
    return auth;
}

function getAuth(forceRefresh) {
    if (!forceRefresh) {
        var cached = getCachedAuth();
        if (cached) return cached;
    }
    clearCachedAuth();
    return fetchBingAuth();
}

function translateChunk(chunk, fromLang, toLang, retried) {
    var auth = getAuth(retried);
    if (!auth) {
        return { error: "Không lấy được token từ Bing Translator." };
    }

    var url = auth.baseUrl + "/ttranslatev3?isVertical=1&IG=" + encodeURIComponent(auth.ig) + "&IID=" + encodeURIComponent(auth.iid);
    var res = fetch(url, {
        method: "POST",
        headers: {
            "User-Agent": BING_UA,
            "Content-Type": "application/x-www-form-urlencoded",
            "Referer": auth.baseUrl + "/translator",
            "Origin": auth.baseUrl
        },
        body: {
            fromLang: fromLang,
            text: chunk,
            to: toLang,
            token: auth.token,
            key: auth.key
        }
    });

    if (!res || !res.ok) {
        if (!retried) {
            clearCachedAuth();
            return translateChunk(chunk, fromLang, toLang, true);
        }
        return { error: "Bing Translator trả về lỗi HTTP " + (res ? res.status : "network") };
    }

    var data = null;
    try {
        data = res.json();
    } catch (e) {
        data = null;
    }

    if (data && data.length && data[0] && data[0].translations && data[0].translations.length) {
        return { text: data[0].translations[0].text };
    }

    if (!retried) {
        clearCachedAuth();
        return translateChunk(chunk, fromLang, toLang, true);
    }

    var errMsg = "Không đọc được kết quả dịch từ Bing.";
    if (data && data.statusCode) {
        errMsg += " (statusCode: " + data.statusCode + ")";
    }
    return { error: errMsg };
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
    var fromLang = normalizeLang(from, true);
    var toLang = normalizeLang(to, false);
    if (isForceVietnameseEnabled() && (!to || /^(auto|auto-detect|en|eng|en-us|en-gb)$/i.test(String(to).trim()))) {
        toLang = "vi";
    }
    var prep = applyNamePlaceholders(String(text));
    var chunks = splitText(prep.text, 950);
    var out = [];

    for (var i = 0; i < chunks.length; i++) {
        var chunk = chunks[i];
        if (!chunk) {
            out.push("");
            continue;
        }
        var res = translateChunk(chunk, fromLang, toLang, false);
        if (res.error) {
            return Response.error(res.error);
        }
        out.push(res.text);
    }

    return Response.success(restoreNamePlaceholders(out.join("\n"), prep.map));
}
