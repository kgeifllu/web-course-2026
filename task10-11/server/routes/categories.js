const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /categories — все категории
router.get('/', (req, res) => {
  try {
    const categories = db.prepare('SELECT * FROM categories ORDER BY id').all();
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось получить категории' });
  }
});

// POST /categories — создать категорию { name, type }
router.post('/', (req, res) => {
  try {
    const { name, type } = req.body || {};

    if (typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Название категории не может быть пустым' });
    }
    if (type !== 'income' && type !== 'expense') {
      return res.status(400).json({ error: 'Тип должен быть income или expense' });
    }

    const result = db
      .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
      .run(name.trim(), type);
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось создать категорию' });
  }
});

module.exports = router;