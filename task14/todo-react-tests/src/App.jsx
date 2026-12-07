import { useEffect, useState } from 'react';
import {
  FILTERS,
  SORTS,
  createTodo,
  toggleTodo,
  removeTodo,
  filterTodos,
  sortTodos,
  getStats,
} from './models/todoModel.js';
import { loadTodos, saveTodos } from './models/storage.js';
import TodoForm from './views/TodoForm.jsx';
import TodoList from './views/TodoList.jsx';
import Filters from './views/Filters.jsx';
import SortSelect from './views/SortSelect.jsx';
import Stats from './views/Stats.jsx';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState(FILTERS.ALL);
  const [sort, setSort] = useState(SORTS.NEW);

  useEffect(() => {
    setTodos(loadTodos());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveTodos(todos);
  }, [todos, loaded]);

  const handleAdd = (text) => {
    const todo = createTodo(text);
    if (todo) setTodos((prev) => [...prev, todo]);
  };
  const handleToggle = (id) => setTodos((prev) => toggleTodo(prev, id));
  const handleDelete = (id) => setTodos((prev) => removeTodo(prev, id));

  const visible = sortTodos(filterTodos(todos, filter), sort);

  return (
    <main className="app">
      <h1>Список задач</h1>
      <TodoForm onAdd={handleAdd} />
      <div className="toolbar">
        <Filters current={filter} onChange={setFilter} />
        <SortSelect value={sort} onChange={setSort} />
      </div>
      <Stats {...getStats(todos)} />
      <TodoList todos={visible} onToggle={handleToggle} onDelete={handleDelete} />
    </main>
  );
}
