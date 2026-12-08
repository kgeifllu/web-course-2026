const Transaction = require('../models/transactionModel');
const Category = require('../models/categoryModel');

const TYPES = ['income', 'expense'];

function isValidDate(value) {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(value));
}

// Проверяет тело запроса. Возвращает { error } или { data } с очищенными значениями.
// Сервер не доверяет клиенту, поэтому проверяем всё заново.
function validateBody(body) {
  const amount = Number(body.amount);
  const category_id = Number(body.category_id);

  if (body.amount === '' || body.amount == null || !Number.isFinite(amount) || amount <= 0) {
    return { error: 'amount должен быть числом больше 0' };
  }
  if (!Number.isInteger(category_id) || !Category.getById(category_id)) {
    return { error: 'Категории с таким category_id не существует' };
  }
  if (!isValidDate(body.date)) {
    return { error: 'date должна быть в формате ГГГГ-ММ-ДД' };
  }
  const comment = body.comment == null ? null : String(body.comment).trim().slice(0, 200);

  return { data: { amount, category_id, date: body.date, comment } };
}

exports.getAll = (req, res) => {
  try {
    const { category_id, type, from, to } = req.query;

    if (type && !TYPES.includes(type)) return res.status(400).json({ error: 'Неверный type' });
    if (from && !isValidDate(from)) return res.status(400).json({ error: 'Неверная дата from' });
    if (to && !isValidDate(to)) return res.status(400).json({ error: 'Неверная дата to' });
    if (category_id && !Number.isInteger(Number(category_id))) {
      return res.status(400).json({ error: 'Неверный category_id' });
    }

    res.json(Transaction.getAll({ category_id, type, from, to }));
  } catch (err) {
    res.status(500).json({ error: 'Не удалось получить операции: ' + err.message });
  }
};

exports.create = (req, res) => {
  try {
    const { error, data } = validateBody(req.body);
    if (error) return res.status(400).json({ error });
    res.status(201).json(Transaction.create(data));
  } catch (err) {
    res.status(500).json({ error: 'Не удалось создать операцию: ' + err.message });
  }
};

exports.update = (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Неверный id' });

    const { error, data } = validateBody(req.body);
    if (error) return res.status(400).json({ error });

    const updated = Transaction.update(id, data);
    if (!updated) return res.status(404).json({ error: 'Операция не найдена' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось обновить операцию: ' + err.message });
  }
};

exports.remove = (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Неверный id' });

    if (!Transaction.remove(id)) return res.status(404).json({ error: 'Операция не найдена' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Не удалось удалить операцию: ' + err.message });
  }
};
