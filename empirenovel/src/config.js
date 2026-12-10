var BASE_URL = "https://www.empirenovel.com";
try {
    if (typeof config_url !== "undefined" && config_url) {
        BASE_URL = String(config_url).replace(/\/+$/, "");
    }
} catch (e) {}

function resolveUrl(href) {
    if (!href) return "";
    var s = String(href).trim();
    if (s.indexOf("http://") === 0 || s.indexOf("https://") === 0) return s;
    if (s.indexOf("//") === 0) return "https:" + s;
    if (s.charAt(0) === "/") return BASE_URL + s;
    return BASE_URL + "/" + s;
}

function isCloudflareDoc(doc) {
    if (!doc) return true;
    try {
        var title = String(doc.select("title").text() || "").toLowerCase();
        if (title.indexOf("just a moment") !== -1 || title.indexOf("attention required") !== -1) {
            return true;
        }
        if (doc.select("#challenge-running, #challenge-stage, #cf-please-wait").size() > 0) {
            return true;
        }
        var h = doc.html();
        if (!h || h.length < 200) return true;
    } catch (e) {
        return true;
    }
    return false;
}

function fetchDoc(url) {
    var target = resolveUrl(url);

    // 1. Thử fetch() mặc định (dùng chung UserAgent.system() và cookie jar của vBook)
    try {
        var res = fetch(target);
        if (res && res.ok) {
            var doc = res.html();
            if (doc && !isCloudflareDoc(doc)) {
                return doc;
            }
        }
    } catch (e) {}

    // 2. Fallback sang WebView (Engine.newBrowser), chặn quảng cáo/script nặng để không bị timeout
    if (typeof Engine !== "undefined" && Engine.newBrowser) {
        var browser = null;
        try {
            browser = Engine.newBrowser();
            if (browser.block) {
                browser.block([
                    ".*googlesyndication.*",
                    ".*doubleclick.*",
                    ".*google-analytics.*",
                    ".*googletagmanager.*",
                    ".*adservice.*",
                    ".*popads.*",
                    ".*sw\.js.*"
                ]);
            }
            var bdoc = browser.launch(target, 12000);
            for (var i = 0; i < 6; i++) {
                if (bdoc && !isCloudflareDoc(bdoc)) {
                    return bdoc;
                }
                bdoc = browser.html(1000);
            }
            if (bdoc && !isCloudflareDoc(bdoc)) {
                return bdoc;
            }
        } catch (e2) {}
        finally {
            if (browser && browser.close) {
                try { browser.close(); } catch (e3) {}
            }
        }
    }
    return null;
}
