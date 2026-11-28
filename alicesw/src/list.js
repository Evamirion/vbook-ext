load('config.js');
function execute(input, page) {
    return listBooks(input || "/books?sort_by=last_chapter_at&sort_order=desc", page);
}
