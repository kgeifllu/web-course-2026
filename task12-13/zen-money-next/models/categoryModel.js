import db from '@/lib/db';

export function getAll() {
  return db.prepare('SELECT * FROM categories ORDER BY id').all();
}

export function getById(id) {
  return db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
}

export function create({ name, type }) {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
    .run(name, type);
  return getById(lastInsertRowid);
}
