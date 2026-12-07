// Every article the API has returned, by id, so /news/:id/read and
// /news/:id/favorite can look them up. In memory; oldest entries are dropped past the cap.
const crypto = require('crypto');

const MAX_ARTICLES = 5000;
const articles = new Map(); // id -> article

// NewsAPI articles have no id, so derive a stable one from the URL.
function articleId(url) {
    return crypto.createHash('sha256').update(url).digest('hex').slice(0, 16);
}

function save(article) {
    articles.delete(article.id);
    articles.set(article.id, article);
    while (articles.size > MAX_ARTICLES) {
        articles.delete(articles.keys().next().value);
    }
}

function findById(id) {
    return articles.get(id);
}

module.exports = { articleId, save, findById };
