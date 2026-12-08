# Zen-Money: сервер (Express + SQLite)

REST API на Node.js. Архитектура MVC:

- `models/` — работа с базой (SQL);
- `controllers/` — валидация и логика, формирование ответа (200 / 201 / 400 / 404 / 500);
- `routes/` — какой URL и метод вызывает какой контроллер;
- `db.js` — подключение к SQLite, создание таблиц и стартовых категорий;
- `server.js` — точка входа (cors, express.json, подключение роутов).

## Установка и запуск

```
cd server
npm install
npm start        # или: node server.js
```

Сервер: http://localhost:3001

Файл `database.sqlite` создаётся автоматически при первом запуске, таблицы создаются через `CREATE TABLE IF NOT EXISTS`, а в пустую таблицу categories добавляются «Еда», «Транспорт», «Зарплата». В git файл базы не попадает (`.gitignore`).

## Роуты

| Метод | Роут | Описание |
|---|---|---|
| GET | /categories | все категории |
| POST | /categories | создать категорию (`name`, `type`) |
| GET | /transactions | операции; фильтры `?category_id=&type=&from=&to=` работают через WHERE в SQL |
| POST | /transactions | создать операцию |
| PUT | /transactions/:id | обновить операцию |
| DELETE | /transactions/:id | удалить операцию |

Валидация на сервере: `amount` — число > 0, `category_id` существует, `date` в формате ГГГГ-ММ-ДД. Ошибки: 400 с телом `{ "error": "..." }`; несуществующий id при PUT/DELETE — 404.

## Лог проверки через curl

```

$ curl http://localhost:3001/categories
[{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Транспорт","type":"expense"},{"id":3,"name":"Зарплата","type":"income"}]
[HTTP 200]

$ curl -X POST http://localhost:3001/categories -H Content-Type: application/json -d {"name":"Подарки","type":"expense"}
{"id":4,"name":"Подарки","type":"expense"}
[HTTP 201]

$ curl -X POST http://localhost:3001/transactions -H Content-Type: application/json -d {"amount":350.5,"category_id":1,"date":"2026-11-20","comment":"обед"}
{"id":1,"amount":350.5,"category_id":1,"date":"2026-11-20","comment":"обед","category_name":"Еда","type":"expense"}
[HTTP 201]

$ curl -X POST http://localhost:3001/transactions -H Content-Type: application/json -d {"amount":90000,"category_id":3,"date":"2026-11-25","comment":"аванс"}
{"id":2,"amount":90000,"category_id":3,"date":"2026-11-25","comment":"аванс","category_name":"Зарплата","type":"income"}
[HTTP 201]

$ curl http://localhost:3001/transactions?type=expense&from=2026-11-01
[{"id":1,"amount":350.5,"category_id":1,"date":"2026-11-20","comment":"обед","category_name":"Еда","type":"expense"}]
[HTTP 200]

$ curl -X PUT http://localhost:3001/transactions/1 -H Content-Type: application/json -d {"amount":400,"category_id":1,"date":"2026-11-20","comment":"обед+кофе"}
{"id":1,"amount":400,"category_id":1,"date":"2026-11-20","comment":"обед+кофе","category_name":"Еда","type":"expense"}
[HTTP 200]

$ curl -X DELETE http://localhost:3001/transactions/2
{"success":true}
[HTTP 200]

--- ошибки ---

$ curl -X POST http://localhost:3001/transactions -H Content-Type: application/json -d {"amount":-5,"category_id":1,"date":"2026-11-20"}
{"error":"amount должен быть числом больше 0"}
[HTTP 400]

$ curl -X POST http://localhost:3001/transactions -H Content-Type: application/json -d {"amount":5,"category_id":999,"date":"2026-11-20"}
{"error":"Категории с таким category_id не существует"}
[HTTP 400]

$ curl -X DELETE http://localhost:3001/transactions/999
{"error":"Операция не найдена"}
[HTTP 404]

$ curl -X PUT http://localhost:3001/transactions/999 -H Content-Type: application/json -d {"amount":5,"category_id":1,"date":"2026-11-20"}
{"error":"Операция не найдена"}
[HTTP 404]
```
