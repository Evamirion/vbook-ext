var BAIDU_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var BAIDU_MOBILE_UA = "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
var CACHE_KEY = "baidu_fanyi_auth_v2";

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
    if (!lang || lang === "auto" || lang === "auto-detect") {
        return isSource ? "" : "vie";
    }
    var lower = String(lang).toLowerCase();
    if (lower === "vi") return "vie";
    if (lower === "ja") return "jp";
    if (lower === "ko") return "kor";
    if (lower === "fr") return "fra";
    if (lower === "es") return "spa";
    if (lower === "ar") return "ara";
    if (lower === "zh-cn" || lower === "zh-hans") return "zh";
    if (lower === "zh-tw" || lower === "zh-hk" || lower === "zh-hant") return "cht";
    return lang;
}

function baiduN(r, o) {
    for (var t = 0; t < o.length - 2; t += 3) {
        var a = o.charAt(t + 2);
        a = a >= "a" ? a.charCodeAt(0) - 87 : Number(a);
        a = "+" === o.charAt(t + 1) ? r >>> a : r << a;
        r = "+" === o.charAt(t) ? (r + a) & 4294967295 : r ^ a;
    }
    return r;
}

function baiduSign(r, gtk) {
    var o = r.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g);
    if (null === o) {
        var t = r.length;
        if (t > 30) {
            r = "" + r.substr(0, 10) + r.substr(Math.floor(t / 2) - 5, 10) + r.substr(-10, 10);
        }
    } else {
        var e = r.split(/[\uD800-\uDBFF][\uDC00-\uDFFF]/);
        var C = 0;
        var h = e.length;
        var f = [];
        for (; C < h; C++) {
            if ("" !== e[C]) {
                var chars = e[C].split("");
                for (var idx = 0; idx < chars.length; idx++) {
                    f.push(chars[idx]);
                }
            }
            if (C !== h - 1) {
                f.push(o[C]);
            }
        }
        var g = f.length;
        if (g > 30) {
            r = f.slice(0, 10).join("") + f.slice(Math.floor(g / 2) - 5, Math.floor(g / 2) + 5).join("") + f.slice(-10).join("");
        }
    }

    var u = gtk || "320305.131321201";
    var d = u.split(".");
    var m = Number(d[0]) || 0;
    var s = Number(d[1]) || 0;
    var S = [];
    var c = 0;
    for (var v = 0; v < r.length; v++) {
        var A = r.charCodeAt(v);
        if (128 > A) {
            S[c++] = A;
        } else {
            if (2048 > A) {
                S[c++] = A >> 6 | 192;
            } else {
                if (55296 === (64512 & A) && v + 1 < r.length && 56320 === (64512 & r.charCodeAt(v + 1))) {
                    A = 65536 + ((1023 & A) << 10) + (1023 & r.charCodeAt(++v));
                    S[c++] = A >> 18 | 240;
                    S[c++] = A >> 12 & 63 | 128;
                } else {
                    S[c++] = A >> 12 | 224;
                    S[c++] = A >> 6 & 63 | 128;
                }
            }
            S[c++] = 63 & A | 128;
        }
    }

    var p = m;
    var F = "" + String.fromCharCode(43) + String.fromCharCode(45) + String.fromCharCode(97) + ("" + String.fromCharCode(94) + String.fromCharCode(43) + String.fromCharCode(54));
    var D = "" + String.fromCharCode(43) + String.fromCharCode(45) + String.fromCharCode(51) + ("" + String.fromCharCode(94) + String.fromCharCode(43) + String.fromCharCode(98)) + ("" + String.fromCharCode(43) + String.fromCharCode(45) + String.fromCharCode(102));

    for (var b = 0; b < S.length; b++) {
        p += S[b];
        p = baiduN(p, F);
    }
    p = baiduN(p, D);
    p ^= s;
    if (0 > p) {
        p = (2147483647 & p) + 2147483648;
    }
    p %= 1e6;
    return p.toString() + "." + (p ^ m);
}

function getCachedAuth() {
    if (typeof cacheStorage === "undefined") return null;
    var raw = cacheStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    try {
        var auth = JSON.parse(raw);
        if (auth && auth.token && auth.gtk && auth.expiresAt && Date.now() < auth.expiresAt) {
            return auth;
        }
    } catch (e) {}
    return null;
}

function clearCachedAuth() {
    if (typeof cacheStorage !== "undefined") {
        cacheStorage.removeItem(CACHE_KEY);
    }
}

function extractBaiduTokenFromHtml(html) {
    if (!html) return null;
    var tokenMatch = html.match(/["']?token["']?\s*[:=]\s*["']([0-9a-fA-F]{16,64})["']/);
    var gtkMatch = html.match(/["']?gtk["']?\s*[:=]\s*["']([0-9.]+)["']/);
    if (!tokenMatch) return null;
    return {
        token: tokenMatch[1],
        gtk: gtkMatch ? gtkMatch[1] : "320305.131321201",
        expiresAt: Date.now() + 1800000
    };
}

function extractCookieHeader(res) {
    if (!res || !res.headers) return "";
    var raw = res.headers["set-cookie"] || res.headers["Set-Cookie"] || "";
    if (!raw) return "";
    var str = Array.isArray ? (Array.isArray(raw) ? raw.join("; ") : String(raw)) : String(raw);
    var parts = str.split(/[,;]/);
    var pairs = [];
    for (var i = 0; i < parts.length; i++) {
        var seg = parts[i].trim();
        if (/^(BAIDUID|BAIDUID_BFESS|BIDUPSID|PSTM|H_PS_PSSID)=/i.test(seg)) {
            pairs.push(seg);
        }
    }
    return pairs.join("; ");
}

function fetchBaiduAuthOnce() {
    var attempts = [
        { url: "https://fanyi.baidu.com/", ua: BAIDU_MOBILE_UA },
        { url: "https://fanyi.baidu.com/?aldtype=16047", ua: BAIDU_MOBILE_UA },
        { url: "https://fanyi.baidu.com/?aldtype=16047", ua: BAIDU_UA }
    ];
    for (var i = 0; i < attempts.length; i++) {
        var cfg = attempts[i];
        var hdrs = {
            "User-Agent": cfg.ua,
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8"
        };
        var res1 = fetch(cfg.url, { method: "GET", headers: hdrs });
        var ck = extractCookieHeader(res1);
        if (res1 && res1.ok) {
            var p1 = extractBaiduTokenFromHtml(res1.text());
            if (p1) {
                p1.cookie = ck;
                return p1;
            }
        }
        // Lần GET thứ 2 gửi kèm BAIDUID cookie để Baidu nhả token trong HTML
        if (ck) hdrs["Cookie"] = ck;
        var res2 = fetch(cfg.url, { method: "GET", headers: hdrs });
        var ck2 = extractCookieHeader(res2) || ck;
        if (res2 && res2.ok) {
            var p2 = extractBaiduTokenFromHtml(res2.text());
            if (p2) {
                p2.cookie = ck2;
                return p2;
            }
        }
    }
    return null;
}

function fetchBaiduAuthViaBrowser() {
    if (typeof Engine === "undefined" || !Engine.newBrowser) return null;
    var browser = null;
    try {
        browser = Engine.newBrowser();
        if (browser.setUserAgent) {
            browser.setUserAgent(BAIDU_MOBILE_UA);
        }
        var doc = browser.launch("https://fanyi.baidu.com/", 15000);
        if (doc && doc.html) {
            var parsedDoc = extractBaiduTokenFromHtml(doc.html());
            if (parsedDoc) return parsedDoc;
        }
        var jsRes = browser.callJs("'' + ((window.common && window.common.token) || '') + '|' + (window.gtk || '') + '|' + (document.cookie || '')", 5000);
        if (jsRes) {
            var txt = jsRes.text ? jsRes.text() : String(jsRes);
            var segs = txt.split("|");
            if (segs[0] && segs[0].length >= 16) {
                return {
                    token: segs[0].trim(),
                    gtk: (segs[1] && segs[1].trim()) ? segs[1].trim() : "320305.131321201",
                    cookie: segs[2] ? segs[2].trim() : "",
                    expiresAt: Date.now() + 1800000
                };
            }
        }
    } catch (e) {}
    finally {
        if (browser && browser.close) {
            try { browser.close(); } catch (e2) {}
        }
    }
    return null;
}

function getAuth(forceRefresh) {
    if (!forceRefresh) {
        var cached = getCachedAuth();
        if (cached) return cached;
    }
    clearCachedAuth();
    var auth = fetchBaiduAuthOnce();
    if (!auth) {
        auth = fetchBaiduAuthOnce();
    }
    if (!auth) {
        auth = fetchBaiduAuthViaBrowser();
    }
    if (auth && typeof cacheStorage !== "undefined") {
        try {
            cacheStorage.setItem(CACHE_KEY, JSON.stringify(auth));
        } catch (e) {}
    }
    return auth;
}

function detectLang(sample) {
    var res = fetch("https://fanyi.baidu.com/langdetect", {
        method: "POST",
        headers: {
            "User-Agent": BAIDU_UA,
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            "Origin": "https://fanyi.baidu.com",
            "Referer": "https://fanyi.baidu.com/"
        },
        body: {
            query: sample.substring(0, 200)
        }
    });
    if (!res || !res.ok) return "zh";
    try {
        var data = res.json();
        if (data && data.lan) {
            return data.lan;
        }
    } catch (e) {}
    return "zh";
}

function tryTransApi(chunk, srcLang, toLang) {
    var res = fetch("https://fanyi.baidu.com/transapi", {
        method: "POST",
        headers: {
            "User-Agent": BAIDU_UA,
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            "Origin": "https://fanyi.baidu.com",
            "Referer": "https://fanyi.baidu.com/"
        },
        body: {
            from: srcLang,
            to: toLang,
            query: chunk,
            source: "txt"
        }
    });
    if (!res || !res.ok) return null;
    try {
        var data = res.json();
        if (data && data.data && data.data.length > 0) {
            var out = [];
            for (var i = 0; i < data.data.length; i++) {
                out.push(data.data[i].dst || "");
            }
            return out.join("\n");
        }
    } catch (e) {}
    return null;
}

function tryBaseTrans(chunk, srcLang, toLang, auth) {
    var sign = baiduSign(chunk, auth.gtk);
    var res = fetch("https://fanyi.baidu.com/basetrans", {
        method: "POST",
        headers: (function () {
            var h = {
                "User-Agent": BAIDU_MOBILE_UA,
                "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                "Origin": "https://fanyi.baidu.com",
                "Referer": "https://fanyi.baidu.com/",
                "X-Requested-With": "XMLHttpRequest"
            };
            if (auth && auth.cookie) h["Cookie"] = auth.cookie;
            return h;
        })(),
        body: {
            from: srcLang,
            to: toLang,
            query: chunk,
            transtype: "translang",
            simple_means_flag: "3",
            sign: sign,
            token: auth.token
        }
    });
    if (!res || !res.ok) {
        return { error: "basetrans HTTP " + (res ? res.status : "network") };
    }
    try {
        var data = res.json();
        if (data && data.trans && data.trans.length > 0) {
            var out = [];
            for (var i = 0; i < data.trans.length; i++) {
                out.push(data.trans[i].dst || "");
            }
            return { text: out.join("\n") };
        }
        if (data && data.errno) {
            return { errno: data.errno, error: "basetrans errno " + data.errno };
        }
    } catch (e) {}
    return { error: "basetrans invalid response" };
}

function translateChunk(chunk, fromLang, toLang, retried) {
    var srcLang = fromLang || detectLang(chunk);

    var fast = tryTransApi(chunk, srcLang, toLang);
    if (fast !== null) {
        return { text: fast };
    }

    var auth = getAuth(retried);
    if (!auth) {
        return { error: "Không lấy được token từ Baidu Translate." };
    }

    var baseRes = tryBaseTrans(chunk, srcLang, toLang, auth);
    if (baseRes.text !== undefined) {
        return { text: baseRes.text };
    }

    if (!retried && baseRes.errno) {
        clearCachedAuth();
        return translateChunk(chunk, fromLang, toLang, true);
    }

    return { error: "Baidu Translate không khả dụng (" + (baseRes.error || "lỗi không xác định") + ")." };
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
        toLang = "vie";
    }
    var prep = applyNamePlaceholders(String(text));
    var chunks = splitText(prep.text, 4000);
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
