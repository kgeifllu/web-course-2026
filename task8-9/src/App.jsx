import { useState } from 'react';
import TodoForm from './components/TodoForm.jsx';
import Filters from './components/Filters.jsx';
import Stats from './components/Stats.jsx';
import TodoList from './components/TodoList.jsx';
import { FILTERS } from './todoConfig.js';

// App хранит список задач и выбранный фильтр.
// Остальные компоненты получают данные и функции через props
export default function App() {
  const [todos, setTodos] = useState([]);
  const [filterId, setFilterId] = useState('all');

  function addTodo(text, completed) {
    const newTodo = {
      id: crypto.randomUUID(), // уникальный идентификатор
      text,
      completed,
      createdAt: Date.now(),
    };
    setTodos(prev => [...prev, newTodo]);
  }

  function toggleTodo(id) {
    setTodos(prev =>
      prev.map(todo => (todo.id === id ? { ...todo, completed: !todo.completed } : todo))
    );
  }

  function deleteTodo(id) {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }

  function editTodo(id, text) {
    setTodos(prev => prev.map(todo => (todo.id === id ? { ...todo, text } : todo)));
  }

  const activeFilter = FILTERS.find(filter => filter.id === filterId);
  const visibleTodos = todos.filter(activeFilter.test);
  const completedCount = todos.filter(todo => todo.completed).length;

  return (
    <div className="app">
      <h1>Todo-list</h1>
      <TodoForm onAdd={addTodo} />
      <Stats
        total={todos.length}
        active={todos.length - completedCount}
        completed={completedCount}
      />
      <div className="toolbar">
        <Filters filters={FILTERS} activeFilter={filterId} onChange={setFilterId} />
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