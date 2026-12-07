import { FILTERS } from '../models/todoModel.js';

const LABELS = [
  [FILTERS.ALL, 'Все'],
  [FILTERS.ACTIVE, 'Активные'],
  [FILTERS.COMPLETED, 'Завершённые'],
];

/** @param {{ current: string, onChange: (filter: string) => void }} props */
export default function Filters({ current, onChange }) {
  return (
    <div className="filters">
      {LABELS.map(([value, label]) => (
        <button
          key={value}
          type="button"
          className={current === value ? 'active' : ''}
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
