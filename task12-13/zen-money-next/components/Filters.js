'use client';

export default function Filters({ categories, filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <section className="filters">
      <label>
        Тип
        <select value={filters.type} onChange={set('type')}>
          <option value="">Все</option>
          <option value="income">Доходы</option>
          <option value="expense">Расходы</option>
        </select>
      </label>
      <label>
        Категория
        <select value={filters.category_id} onChange={set('category_id')}>
          <option value="">Все</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label>
        С
        <input type="date" value={filters.from} onChange={set('from')} />
      </label>
      <label>
        По
        <input type="date" value={filters.to} onChange={set('to')} />
      </label>
    </section>
  );
}
