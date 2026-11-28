import { memo } from 'react';

/**
 * Выпадающий список сортировок.
 * @param {{
 *   sorts: { id: string, label: string }[],
 *   activeSort: string,
 *   onChange: (id: string) => void
 * }} props
 */
function Sorting({ sorts, activeSort, onChange }) {
  return (
    <label className="sorting">
      Сортировка:
      <select value={activeSort} onChange={event => onChange(event.target.value)}>
        {sorts.map(sort => (
          <option key={sort.id} value={sort.id}>
            {sort.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default memo(Sorting);