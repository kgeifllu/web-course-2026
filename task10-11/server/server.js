const express = require('express');
const cors = require('cors');
const categoriesRouter = require('./routes/categories');
const transactionsRouter = require('./routes/transactions');

const app = express();
const PORT = 3001;

// Глобальные middleware: разрешаем запросы с других адресов и читаем JSON из тела
app.use(cors());
app.use(express.json());

// Роуты
app.use('/categories', categoriesRouter);
app.use('/transactions', transactionsRouter);

// Запрос на несуществующий адрес
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

// Обработчик ошибок (например, в теле запроса сломанный JSON)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
  }
  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});