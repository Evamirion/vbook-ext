load('config.js');
function execute(input, page) {
    let data = apiGet("/books/" + input + "/related");
    if (!data) return Response.success([], "");
    let rows = (data.similar || []).concat(data.for_you || []);
    let items = [];
    let seen = {};
    for (let i = 0; i < rows.length; i++) {
        let item = mapBook(rows[i]);
        if (seen[item.link]) continue;
        seen[item.link] = true;
        items.push(item);
    }
    return Response.success(items, "");
}
