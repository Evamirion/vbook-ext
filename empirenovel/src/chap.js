load("config.js");

function execute(url) {
    var doc = fetchDoc(url);
    if (!doc) return null;

    var contentEl = doc.select("#read-novel, .read-novel, #chapter-content, .chapter-content, article").first();
    if (!contentEl) return null;

    contentEl.select("script, style, noscript, iframe, ins, input, button, form, svg, nav, header, footer, .ads, .ad, .advertisement").remove();
    var htm = contentEl.html();
    if (!htm) return null;
    htm = htm.replace(/read\s+(?:latest|free)\s+(?:chapters?|novels?)\s+(?:at|on)\s+(?:www\.)?empirenovel\.com/gi, "");
    return Response.success(htm);
}
