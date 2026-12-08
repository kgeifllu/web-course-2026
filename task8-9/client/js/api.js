// Все запросы к серверу собраны здесь. Другие модули про fetch ничего не знают.
const API_URL = 'http://localhost:3001';

// Общая функция: отправляет запрос и превращает ошибки сервера в исключения
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(API_URL + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (err) {
    // fetch падает, если сервер вообще недоступен
    throw new Error('Сервер недоступен. Запущен ли он на порту 3001?');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Ошибка сервера (${response.status})`);
  }
  return data;
}

export function getCategories() {
  return request('/categories');
}

export function createCategory(category) {
  return request('/categories', { method: 'POST', body: JSON.stringify(category) });
}

// filters: { type, category_id, from, to } — фильтрует сервер (WHERE в SQL)
export function getTransactions(filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value); // пустые фильтры не отправляем
  }
  const query = params.toString();
  return request('/transactions' + (query ? '?' + query : ''));
}

export function createTransaction(tx) {
  return request('/transactions', { method: 'POST', body: JSON.stringify(tx) });
}

export function updateTransaction(id, tx) {
  return request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(tx) });
}

export function deleteTransaction(id) {
  return request(`/transactions/${id}`, { method: 'DELETE' });
}
