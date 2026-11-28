import { memo } from 'react';

/**
 * Кнопки фильтров. Список фильтров приходит из App, поэтому новый фильтр
 * добавляется только в todoConfig.js.
 * @param {{
 *   filters: { id: string, label: string }[],
 *   activeFilter: string,
 *   onChange: (id: string) => void
 * }} props
 */
function Filters({ filters, activeFilter, onChange }) {
  return (
    <div className="filters">
      {filters.map(filter => (
        <button
          key={filter.id}
          type="button"
          className={filter.id === activeFilter ? 'active' : ''}
          onClick={() => onChange(filter.id)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

// memo: кнопки фильтров не перерисовываются, пока не сменился выбранный фильтр
export default memo(Filters);