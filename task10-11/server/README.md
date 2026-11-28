\# Zen-Money: сервер (лабораторная 10–11, часть 1)



Сервер на Node.js + Express с базой данных SQLite (библиотека `better-sqlite3`). Хранит категории и операции (доходы/расходы), проверяет входные данные и фильтрует операции прямо в SQL-запросе.



\## Установка и запуск



```

cd task10-11/server

npm install

npm start

```



Сервер запускается на http://localhost:3001



\## База данных



Файл `database.sqlite` создаётся автоматически при первом запуске (код в `db.js`): создаются таблицы `categories` и `transactions`, и если категорий ещё нет, добавляются стартовые: «Еда», «Транспорт» (расходы) и «Зарплата» (доход). Сам файл базы в git не хранится (`\*.sqlite` добавлен в `.gitignore`).



\## Роуты



| Метод | Роут | Что делает |

|---|---|---|

| GET | `/categories` | все категории |

| POST | `/categories` | создать категорию (`name`, `type`) |

| GET | `/transactions` | все операции; фильтры `?category\_id=`, `?type=`, `?from=\&to=` (через `WHERE` в SQL) |

| GET | `/transactions/:id` | одна операция |

| POST | `/transactions` | создать операцию (сумма > 0, категория должна существовать, иначе `400`) |

| PUT | `/transactions/:id` | обновить операцию (`404`, если её нет) |

| DELETE | `/transactions/:id` | удалить операцию (`404`, если её нет) |



\## Проверка через curl



После `->` указан код ответа сервера.



```

curl -s -w " -> %{http\_code}\\n" http://localhost:3001/categories

\[{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Транспорт","type":"expense"},{"id":3,"name":"Зарплата","type":"income"}] -> 200



curl -s -w " -> %{http\_code}\\n" -X POST http://localhost:3001/categories -H "Content-Type: application/json" -d "{\\"name\\":\\"Kafe\\",\\"type\\":\\"expense\\"}"

{"id":4,"name":"Kafe","type":"expense"} -> 201



curl -s -w " -> %{http\_code}\\n" -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d "{\\"amount\\":15.5,\\"category\_id\\":1,\\"date\\":\\"2026-11-28\\",\\"comment\\":\\"obed\\"}"

{"id":1,"amount":15.5,"category\_id":1,"date":"2026-11-28","comment":"obed","category\_name":"Еда","type":"expense"} -> 201



curl -s -w " -> %{http\_code}\\n" -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d "{\\"amount\\":1200,\\"category\_id\\":3,\\"date\\":\\"2026-11-25\\"}"

{"id":2,"amount":1200,"category\_id":3,"date":"2026-11-25","comment":null,"category\_name":"Зарплата","type":"income"} -> 201



curl -s -w " -> %{http\_code}\\n" -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d "{\\"amount\\":-5,\\"category\_id\\":1,\\"date\\":\\"2026-11-28\\"}"

{"error":"Сумма должна быть числом больше 0"} -> 400



curl -s -w " -> %{http\_code}\\n" -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d "{\\"amount\\":10,\\"category\_id\\":999,\\"date\\":\\"2026-11-28\\"}"

{"error":"Такой категории не существует"} -> 400



curl -s -w " -> %{http\_code}\\n" "http://localhost:3001/transactions?type=expense\&from=2026-11-01"

\[{"id":1,"amount":15.5,"category\_id":1,"date":"2026-11-28","comment":"obed","category\_name":"Еда","type":"expense"}] -> 200



curl -s -w " -> %{http\_code}\\n" -X PUT http://localhost:3001/transactions/1 -H "Content-Type: application/json" -d "{\\"amount\\":20,\\"category\_id\\":1,\\"date\\":\\"2026-11-28\\",\\"comment\\":\\"obed i kofe\\"}"

{"id":1,"amount":20,"category\_id":1,"date":"2026-11-28","comment":"obed i kofe","category\_name":"Еда","type":"expense"} -> 200



curl -s -w " -> %{http\_code}\\n" -X DELETE http://localhost:3001/transactions/1

{"message":"Операция удалена"} -> 200



curl -s -w " -> %{http\_code}\\n" -X DELETE http://localhost:3001/transactions/999

{"error":"Операция не найдена"} -> 404

```

