// Controller: принимает запрос, валидирует, вызывает Model, отправляет ответ
const Category = require('../models/categoryModel');

const TYPES = ['income', 'expense'];

exports.getAll = (req, res) => {
  try {
    res.json(Category.getAll());
  } catch (err) {
    res.status(500).json({ error: 'Не удалось получить категории: ' + err.message });
  }
};

exports.create = (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const { type } = req.body;

    if (!name) return res.status(400).json({ error: 'Название категории обязательно' });
    if (name.length > 50) return res.status(400).json({ error: 'Название не длиннее 50 символов' });
    if (!TYPES.includes(type)) {
      return res.status(400).json({ error: "type должен быть 'income' или 'expense'" });
    }

    res.status(201).json(Category.create(name, type));
  } catch (err) {
    res.status(500).json({ error: 'Не удалось создать категорию: ' + err.message });
  }
};
