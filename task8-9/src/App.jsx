import { useState, useEffect, useMemo, useCallback } from 'react';
import TodoForm from './components/TodoForm.jsx';
import Filters from './components/Filters.jsx';
import Sorting from './components/Sorting.jsx';
import Stats from './components/Stats.jsx';
import TodoList from './components/TodoList.jsx';
import { FILTERS, SORTS } from './todoConfig.js';

const STORAGE_KEY = 'react-todos';

// Прочитать задачи из localStorage (если там пусто или ошибка — пустой список)
function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    return [];
  }
}


const FILTER_KEY = 'react-todos-filter';
const SORT_KEY = 'react-todos-sort';

// Прочитать сохранённый фильтр или сортировку.
// Если сохранённого значения нет среди вариантов — вернуть значение по умолчанию
function loadSetting(key, options, defaultId) {
  try {
    const saved = localStorage.getItem(key);
    return options.some(option => option.id === saved) ? saved : defaultId;
  } catch (err) {
    return defaultId;
  }
}

// App хранит список задач, фильтр и сортировку.
// Остальные компоненты получают данные и функции через props
export default function App() {
  // loadTodos передаётся без скобок: React вызовет её один раз, при первом рендере
  const [todos, setTodos] = useState(loadTodos);
  const [filterId, setFilterId] = useState(() => loadSetting(FILTER_KEY, FILTERS, 'all'));
  const [sortId, setSortId] = useState(() => loadSetting(SORT_KEY, SORTS, 'newest'));

  // useEffect: сохраняем список в localStorage каждый раз, когда он меняется
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (err) {
      // если localStorage недоступен, просто не сохраняем
    }
  }, [todos]);


  // Сохраняем выбранные фильтр и сортировку, чтобы они не сбрасывались после F5
  useEffect(() => {
    try {
      localStorage.setItem(FILTER_KEY, filterId);
      localStorage.setItem(SORT_KEY, sortId);
    } catch (err) {
      // если localStorage недоступен, просто не сохраняем
    }
  }, [filterId, sortId]);

  // useCallback: функции создаются один раз и не меняются между рендерами,
  // поэтому memo-компоненты, которые их получают, не перерисовываются зря.
  // Внутри используется setTodos(prev => ...), поэтому todos в зависимостях не нужен
  const addTodo = useCallback((text, completed) => {
    const newTodo = {
      id: crypto.randomUUID(), // уникальный идентификатор
      text,
      completed,
      createdAt: Date.now(),
    };
    setTodos(prev => [...prev, newTodo]);
  }, []);

  const toggleTodo = useCallback(id => {
    setTodos(prev =>
      prev.map(todo => (todo.id === id ? { ...todo, completed: !todo.completed } : todo))
    );
  }, []);

  const deleteTodo = useCallback(id => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, []);

  const editTodo = useCallback((id, text) => {
    setTodos(prev => prev.map(todo => (todo.id === id ? { ...todo, text } : todo)));
  }, []);

  // useMemo: список пересчитывается только при изменении задач, фильтра или сортировки
  const visibleTodos = useMemo(() => {
    const filter = FILTERS.find(item => item.id === filterId);
    const sort = SORTS.find(item => item.id === sortId);
    // [...todos] — копия массива: sort() не должен менять исходный todos
    return [...todos].sort(sort.compare).filter(filter.test);
  }, [todos, filterId, sortId]);

  const stats = useMemo(() => {
    const completed = todos.filter(todo => todo.completed).length;
    return { total: todos.length, active: todos.length - completed, completed };
  }, [todos]);

  return (
    <div className="app">
      <h1>Todo-list</h1>
      <TodoForm onAdd={addTodo} />
      <Stats total={stats.total} active={stats.active} completed={stats.completed} />
      <div className="toolbar">
        <Filters filters={FILTERS} activeFilter={filterId} onChange={setFilterId} />
        <Sorting sorts={SORTS} activeSort={sortId} onChange={setSortId} />
      </div>
      <TodoList
        todos={visibleTodos}
        onToggle={toggleTodo}
        onDelete={deleteTodo}
        onEdit={editTodo}
      />
    </div>
  );
}