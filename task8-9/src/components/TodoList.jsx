import { memo } from 'react';
import TodoItem from './TodoItem.jsx';

/**
 * Список задач. Сам ничего не хранит — только передаёт данные и функции в TodoItem.
 * @param {{
 *   todos: { id: string, text: string, completed: boolean, createdAt: number }[],
 *   onToggle: (id: string) => void,
 *   onDelete: (id: string) => void,
 *   onEdit: (id: string, text: string) => void
 * }} props
 */
function TodoList({ todos, onToggle, onDelete, onEdit }) {
  if (todos.length === 0) {
    return <p className="empty">Задач нет</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}

// memo: список не перерисовывается, пока не изменился массив задач
export default memo(TodoList);