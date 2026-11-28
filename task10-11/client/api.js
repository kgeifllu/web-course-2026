// api.js — все запросы к серверу

const API_URL = 'http://localhost:3001';

// Общая функция запроса. Если сервер недоступен или вернул ошибку (400/404/500),
// выбрасывает Error с понятным текстом — его покажет main.js
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(API_URL + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
  } catch (err) {
    throw new Error('Сервер недоступен. Проверьте, что он запущен (npm start в папке server)');
  }

  let data = null;
  try {
    data = await response.json();
  } catch (err) {
    data = null;
  }

  if (!response.ok) {
    const text = data && data.error ? data.error : `Ошибка сервера (${response.status})`;
    throw new Error(text);
  }
  return data;
}

export function getCategories() {
  return request('/categories');
}

export function createCategory(category) {
  return request('/categories', {
    method: 'POST',
    body: JSON.stringify(category)
  });
}

// Фильтры уходят на сервер параметрами адреса: /transactions?type=expense&from=2026-11-01
// Сервер сам фильтрует их в SQL (WHERE), на клиенте .filter() для этого не используется
export function getTransactions(filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.append(key, value);
    }
  });
  const query = params.toString();
  return request(query ? `/transactions?${query}` : '/transactions');
}

export function createTransaction(transaction) {
  return request('/transactions', {
    method: 'POST',
    body: JSON.stringify(transaction)
  });
}

export function updateTransaction(id, transaction) {
  return request(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(transaction)
  });
}

export function deleteTransaction(id) {
  return request(`/transactions/${id}`, { method: 'DELETE' });
}