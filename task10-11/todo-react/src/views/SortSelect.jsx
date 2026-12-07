import { SORTS } from '../models/todoModel.js';

/** @param {{ value: string, onChange: (sort: string) => void }} props */
export default function SortSelect({ value, onChange }) {
  return (
    <label className="sort">
      Сортировка
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value={SORTS.NEW}>Сначала новые</option>
        <option value={SORTS.OLD}>Сначала старые</option>
        <option value={SORTS.AZ}>По алфавиту А→Я</option>
        <option value={SORTS.ZA}>По алфавиту Я→А</option>
      </select>
    </label>
  );
}
