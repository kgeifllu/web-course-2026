/** @param {{ left: number, done: number }} props */
export default function Stats({ left, done }) {
  return (
    <p className="stats">
      Осталось: {left}, Выполнено: {done}
    </p>
  );
}
