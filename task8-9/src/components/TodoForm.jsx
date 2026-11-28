import { useState, memo } from 'react';

const MAX_LENGTH = 100;

/**
 * Форма добавления задачи: поле ввода, выбор «сразу выполнена» и кнопка.
 * Текст поля хранится в локальном состоянии формы — App о нём не знает.
 * @param {{ onAdd: (text: string, completed: boolean) => void }} props
 */
function TodoForm({ onAdd }) {
  const [text, setText] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  // Срабатывает и по кнопке, и по Enter в поле ввода
  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();

    if (trimmed === '') {
      setError('Введите текст задачи');
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      setError(`Не больше ${MAX_LENGTH} символов`);
      return;
    }

    onAdd(trimmed, completed);
    setText('');
    setCompleted(false);
    setError('');
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="todo-form__row">
        <input
          type="text"
          value={text}
          onChange={event => setText(event.target.value)}
          placeholder="Новая задача"
        />
        <button type="submit">Добавить</button>
      </div>
      <label className="todo-form__check">
        <input
          type="checkbox"
          checked={completed}
          onChange={event => setCompleted(event.target.checked)}
        />
        Сразу отметить выполненной
      </label>
      {error && <p className="todo-form__error">{error}</p>}
    </form>
  );
}

// memo: форма не перерисовывается, пока не изменились её props (onAdd)
export default memo(TodoForm);