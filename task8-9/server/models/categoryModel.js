// Model: всё, что связано с SQL для таблицы categories
const db = require('../db');

const Category = {
  getAll() {
    return db.prepare('SELECT * FROM categories ORDER BY id').all();
  },

  getById(id) {
    return db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  },

  create(name, type) {
    const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
    return this.getById(info.lastInsertRowid);
  },
};

module.exports = Category;
