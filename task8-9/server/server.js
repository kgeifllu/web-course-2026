const express = require('express');
const cors = require('cors');
require('./db'); // при импорте создаются таблицы и стартовые категории

const categoriesRoutes = require('./routes/categories');
const transactionsRoutes = require('./routes/transactions');

const PORT = 3001;
const app = express();

app.use(cors());          // разрешаем запросы с другого порта (Live Server)
app.use(express.json());  // разбор JSON из тела запроса

app.use('/categories', categoriesRoutes);
app.use('/transactions', transactionsRoutes);

// Неизвестный роут -> 404 в JSON
app.use((req, res) => res.status(404).json({ error: 'Маршрут не найден' }));

// Некорректный JSON в теле и прочие необработанные ошибки
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
  }
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => console.log(`Zen-Money API: http://localhost:${PORT}`));
