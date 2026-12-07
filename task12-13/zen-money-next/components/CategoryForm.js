'use client';

import { useState } from 'react';
import { createCategory } from '@/lib/api';

export default function CategoryForm({ onCreated }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError('Введите название категории');
    try {
      const category = await createCategory({ name, type });
      setName('');
      setError('');
      onCreated(category);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>Новая категория</h2>
      <label>
        Название
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        Тип
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit">Создать категорию</button>
    </form>
  );
}
