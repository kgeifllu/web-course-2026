/** @param {{ todo: {id:number,text:string,completed:boolean}, onToggle: (id:number)=>void, onDelete: (id:number)=>void }} props */
export default function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li className={todo.completed ? 'todo-item completed' : 'todo-item'}>
      <label>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />
        <span>{todo.text}</span>
      </label>
      <button type="button" className="danger" onClick={() => onDelete(todo.id)}>
        Удалить
      </button>
    </li>
  );
}
