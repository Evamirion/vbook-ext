function execute(url) {
    let response = fetch(url);
    if (!response || !response.ok) return null;
    let doc = response.html("utf-8");
    doc.select("div#content script, div#content style, div#content ins").remove();
    let htm = doc.select("div#content").html();
    if (!htm) return null;
    return Response.success(htm);
}
