async function request(url, options) {
  let response;
  try {
    response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Сервер недоступен. Проверьте соединение.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Ошибка ${response.status}`);
  return data;
}

export const getCategories = () => request('/api/categories');

export const createCategory = (body) =>
  request('/api/categories', { method: 'POST', body: JSON.stringify(body) });

export function getTransactions(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return request(`/api/transactions${query ? `?${query}` : ''}`);
}

export const getTransaction = (id) => request(`/api/transactions/${id}`);

export const createTransaction = (body) =>
  request('/api/transactions', { method: 'POST', body: JSON.stringify(body) });

export const updateTransaction = (id, body) =>
  request(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const deleteTransaction = (id) =>
  request(`/api/transactions/${id}`, { method: 'DELETE' });
