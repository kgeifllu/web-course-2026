import { useState, memo } from 'react';

/**
 * Одна задача.
 * В своём состоянии хранит только то, что нужно ей самой: включён ли режим
 * редактирования и черновик текста. Сама задача приходит из App через props,
 * а изменения уходят обратно через onToggle / onDelete / onEdit.
 * @param {{
 *   todo: { id: string, text: string, completed: boolean, createdAt: number },
 *   onToggle: (id: string) => void,
 *   onDelete: (id: string) => void,
 *   onEdit: (id: string, text: string) => void
 * }} props
 */
function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);

  function startEditing() {
    setDraft(todo.text);
    setIsEditing(true);
  }

  function saveEditing() {
    const trimmed = draft.trim();
    if (trimmed === '' || trimmed.length > 100) {
      return;
    }
    onEdit(todo.id, trimmed);
    setIsEditing(false);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      saveEditing();
    }
    if (event.key === 'Escape') {
      setIsEditing(false);
    }
  }

  return (
    <li className={todo.completed ? 'todo-item todo-item--done' : 'todo-item'}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />

      {isEditing ? (
        <input
          className="todo-item__edit"
          value={draft}
          onChange={event => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
        />
      ) : (
        <span className="todo-item__text">{todo.text}</span>
      )}

      <span className="todo-item__date">
        {new Date(todo.createdAt).toLocaleString('ru-RU')}
      </span>

      {isEditing ? (
        <>
          <button type="button" onClick={saveEditing}>Сохранить</button>
          <button type="button" className="secondary" onClick={() => setIsEditing(false)}>
            Отмена
          </button>
        </>
      ) : (
        <>
          <button type="button" className="secondary" onClick={startEditing}>
            Изменить
          </button>
          <button type="button" className="danger" onClick={() => onDelete(todo.id)}>
            Удалить
          </button>
        </>
      )}
    </li>
  );
}

// memo: при изменении одной задачи перерисовывается только она, остальные — нет
export default memo(TodoItem);