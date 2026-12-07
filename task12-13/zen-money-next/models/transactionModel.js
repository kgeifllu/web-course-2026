import db from '@/lib/db';

const SELECT = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

export function getAll({ categoryId, type, from, to } = {}) {
  const where = [];
  const params = [];

  if (categoryId) { where.push('t.category_id = ?'); params.push(categoryId); }
  if (type) { where.push('c.type = ?'); params.push(type); }
  if (from) { where.push('t.date >= ?'); params.push(from); }
  if (to) { where.push('t.date <= ?'); params.push(to); }

  const clause = where.length ? ` WHERE ${where.join(' AND ')}` : '';
  return db.prepare(`${SELECT}${clause} ORDER BY t.date DESC, t.id DESC`).all(...params);
}

export function getById(id) {
  return db.prepare(`${SELECT} WHERE t.id = ?`).get(id);
}

export function create({ amount, category_id, date, comment }) {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
    .run(amount, category_id, date, comment);
  return getById(lastInsertRowid);
}

export function update(id, { amount, category_id, date, comment }) {
  const { changes } = db
    .prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
    .run(amount, category_id, date, comment, id);
  return changes ? getById(id) : null;
}

export function remove(id) {
  return db.prepare('DELETE FROM transactions WHERE id = ?').run(id).changes > 0;
}
