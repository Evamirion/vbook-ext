load('config.js');
function execute(query, page) {
    return listBooks("/search/books?q=" + encodeURIComponent(query || ""), page);
}
