'use client';

import { useState } from 'react';

const today = () => new Date().toISOString().slice(0, 10);

export default function TransactionForm({ categories, initial, submitLabel, onSubmit }) {
  const initialType =
    categories.find((c) => c.id === initial?.category_id)?.type ?? 'expense';

  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState(initial?.amount ?? '');
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? '');
  const [date, setDate] = useState(initial?.date ?? today());
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const options = categories.filter((c) => c.type === type);

  const changeType = (e) => {
    setType(e.target.value);
    setCategoryId('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!(Number(amount) > 0)) return setError('Введите сумму больше 0');
    if (!categoryId) return setError('Выберите категорию');
    if (!date) return setError('Укажите дату');

    setError('');
    setBusy(true);
    try {
      await onSubmit({ amount: Number(amount), category_id: Number(categoryId), date, comment });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        Тип
        <select value={type} onChange={changeType}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </label>
      <label>
        Сумма
        <input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <label>
        Категория
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Выберите категорию</option>
          {options.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label>
        Дата
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label>
        Комментарий
        <input type="text" value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit" className="primary" disabled={busy}>{submitLabel}</button>
    </form>
  );
}
