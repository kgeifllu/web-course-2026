'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCategories, createTransaction } from '@/lib/api';
import TransactionForm from '@/components/TransactionForm';
import CategoryForm from '@/components/CategoryForm';

export default function AddPage() {
  const router = useRouter();
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories().then(setCategories).catch((e) => setError(e.message));
  }, []);

  const handleSubmit = async (data) => {
    await createTransaction(data);
    router.push('/');
  };

  if (error) return <p className="error">{error}</p>;
  if (!categories) return <p className="empty">Загрузка…</p>;

  return (
    <>
      <h1>Новая операция</h1>
      <TransactionForm categories={categories} submitLabel="Добавить операцию" onSubmit={handleSubmit} />
      <CategoryForm onCreated={(c) => setCategories((prev) => [...prev, c])} />
    </>
  );
}
