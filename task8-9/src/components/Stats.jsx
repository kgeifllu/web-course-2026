import { memo } from 'react';

/**
 * Счётчики задач.
 * @param {{ total: number, active: number, completed: number }} props
 */
function Stats({ total, active, completed }) {
  return (
    <p className="stats">
      Всего: {total}, Осталось: {active}, Выполнено: {completed}
    </p>
  );
}

// memo: счётчики перерисовываются только когда меняются сами числа
export default memo(Stats);