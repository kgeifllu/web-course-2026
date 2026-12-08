// Model: SQL для таблицы transactions. Фильтрация делается в WHERE, а не в JS
const db = require('../db');

// JOIN нужен, чтобы вместе с операцией вернуть имя и тип категории
const SELECT_WITH_CATEGORY = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

const Transaction = {
  // filters: { category_id, type, from, to } — любые поля могут отсутствовать
  getAll(filters = {}) {
    const where = [];
    const params = [];

    if (filters.category_id) { where.push('t.category_id = ?'); params.push(filters.category_id); }
    if (filters.type)        { where.push('c.type = ?');        params.push(filters.type); }
    if (filters.from)        { where.push('t.date >= ?');       params.push(filters.from); }
    if (filters.to)          { where.push('t.date <= ?');       params.push(filters.to); }

    const sql = SELECT_WITH_CATEGORY
      + (where.length ? ' WHERE ' + where.join(' AND ') : '')
      + ' ORDER BY t.date DESC, t.id DESC';
    // Значения подставляются через ?, а не склейкой строки — защита от SQL-инъекций
    return db.prepare(sql).all(...params);
  },

  getById(id) {
    return db.prepare(SELECT_WITH_CATEGORY + ' WHERE t.id = ?').get(id);
  },

  create({ amount, category_id, date, comment }) {
    const info = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(amount, category_id, date, comment);
    return this.getById(info.lastInsertRowid);
  },

  update(id, { amount, category_id, date, comment }) {
    const info = db
      .prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(amount, category_id, date, comment, id);
    return info.changes > 0 ? this.getById(id) : null; // null -> контроллер вернёт 404
  },

  remove(id) {
    return db.prepare('DELETE FROM transactions WHERE id = ?').run(id).changes > 0;
  },
};

module.exports = Transaction;
