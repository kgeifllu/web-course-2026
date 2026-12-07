export const FILTERS = { ALL: 'all', ACTIVE: 'active', COMPLETED: 'completed' };
export const SORTS = { NEW: 'new', OLD: 'old', AZ: 'az', ZA: 'za' };

export function createTodo(text, id = Date.now()) {
  const trimmed = typeof text === 'string' ? text.trim() : '';
  if (!trimmed) return null;
  return { id, text: trimmed, completed: false, createdAt: Date.now() };
}

export function toggleTodo(todos, id) {
  return todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
}

export function removeTodo(todos, id) {
  return todos.filter((t) => t.id !== id);
}

export function filterTodos(todos, filter) {
  if (filter === FILTERS.ACTIVE) return todos.filter((t) => !t.completed);
  if (filter === FILTERS.COMPLETED) return todos.filter((t) => t.completed);
  return todos;
}

export function sortTodos(todos, sort) {
  const items = [...todos];
  switch (sort) {
    case SORTS.AZ:
      return items.sort((a, b) => a.text.localeCompare(b.text, 'ru'));
    case SORTS.ZA:
      return items.sort((a, b) => b.text.localeCompare(a.text, 'ru'));
    case SORTS.OLD:
      return items.sort((a, b) => a.createdAt - b.createdAt);
    default:
      return items.sort((a, b) => b.createdAt - a.createdAt);
  }
}

export function getStats(todos) {
  const done = todos.filter((t) => t.completed).length;
  return { left: todos.length - done, done };
}
