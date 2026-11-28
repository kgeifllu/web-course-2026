const express = require('express');
const db = require('../db');

const router = express.Router();

// Общая часть запроса: операция + название и тип её категории
const SELECT_TRANSACTIONS = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id`;

// Найти одну операцию по id (вернёт undefined, если её нет)
function findTransaction(id) {
  return db.prepare(SELECT_TRANSACTIONS + ' WHERE t.id = ?').get(id);
}

// Превратить id из адреса в число; если это не целое число — вернуть null
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

// Проверка тела запроса: возвращает текст ошибки или null, если всё в порядке
function validateTransaction(body) {
  const { amount, category_id, date, comment } = body;

  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Сумма должна быть числом больше 0';
  }
  if (!Number.isInteger(category_id)) {
    return 'Не указана категория';
  }
  if (!db.prepare('SELECT id FROM categories WHERE id = ?').get(category_id)) {
    return 'Такой категории не существует';
  }
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return 'Дата должна быть в формате ГГГГ-ММ-ДД';
  }
  if (comment !== undefined && comment !== null && typeof comment !== 'string') {
    return 'Комментарий должен быть строкой';
  }
  return null;
}

// GET /transactions?category_id=&type=&from=&to= — фильтрация делается в SQL через WHERE
router.get('/', (req, res) => {
  try {
    const { category_id, type, from, to } = req.query;
    const conditions = [];
    const params = [];

    if (category_id) {
      conditions.push('t.category_id = ?');
      params.push(Number(category_id));
    }
    if (type) {
      conditions.push('c.type = ?');
      params.push(type);
    }
    if (from) {
      conditions.push('t.date >= ?');
      params.push(from);
    }
    if (to) {
      conditions.push('t.date <= ?');
      params.push(to);
    }

    let sql = SELECT_TRANSACTIONS;
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY t.date DESC, t.id DESC';

    res.json(db.prepare(sql).all(...params));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось получить операции' });
  }
});

// GET /transactions/:id — одна операция (пригодится в лабе 12–13)
router.get('/:id', (req, res) => {
  try {
    const transaction = findTransaction(parseId(req.params.id));
    if (!transaction) {
      return res.status(404).json({ error: 'Операция не найдена' });
    }
    res.json(transaction);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось получить операцию' });
  }
});

// POST /transactions — создать операцию
router.post('/', (req, res) => {
  try {
    const body = req.body || {};
    const error = validateTransaction(body);
    if (error) {
      return res.status(400).json({ error });
    }

    const result = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(body.amount, body.category_id, body.date, body.comment || null);

    res.status(201).json(findTransaction(result.lastInsertRowid));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось создать операцию' });
  }
});

// PUT /transactions/:id — обновить операцию
router.put('/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!findTransaction(id)) {
      return res.status(404).json({ error: 'Операция не найдена' });
    }

    const body = req.body || {};
    const error = validateTransaction(body);
    if (error) {
      return res.status(400).json({ error });
    }

    db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(body.amount, body.category_id, body.date, body.comment || null, id);

    res.json(findTransaction(id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось обновить операцию' });
  }
});

// DELETE /transactions/:id — удалить операцию
router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(parseId(req.params.id));
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Операция не найдена' });
    }
    res.json({ message: 'Операция удалена' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось удалить операцию' });
  }
});

module.exports = router;