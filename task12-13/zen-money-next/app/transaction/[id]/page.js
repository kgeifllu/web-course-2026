'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  getCategories,
  getTransaction,
  updateTransaction,
  deleteTransaction,
} from '@/lib/api';
import { formatMoney } from '@/lib/format';
import TransactionForm from '@/components/TransactionForm';

export default function TransactionPage() {
  const { id } = useParams();
  const router = useRouter();
  const [transaction, setTransaction] = useState(null);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getTransaction(id), getCategories()])
      .then(([t, c]) => {
        setTransaction(t);
        setCategories(c);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const handleUpdate = async (data) => {
    setTransaction(await updateTransaction(id, data));
    setEditing(false);
  };

  const handleDelete = async () => {
    try {
      await deleteTransaction(id);
      router.push('/');
    } catch (e) {
      setError(e.message);
    }
  };

  if (error) {
    return (
      <>
        <p className="error">{error}</p>
        <Link href="/">← К списку операций</Link>
      </>
    );
  }
  if (!transaction) return <p className="empty">Загрузка…</p>;

  return (
    <>
      <Link href="/">← К списку операций</Link>
      <h1>Операция №{transaction.id}</h1>

      {editing ? (
        <TransactionForm
          categories={categories}
          initial={transaction}
          submitLabel="Сохранить"
          onSubmit={handleUpdate}
        />
      ) : (
        <dl className="details">
          <dt>Сумма</dt>
          <dd className={transaction.type}>{formatMoney(transaction.amount)}</dd>
          <dt>Тип</dt>
          <dd>{transaction.type === 'income' ? 'Доход' : 'Расход'}</dd>
          <dt>Категория</dt>
          <dd>{transaction.category_name}</dd>
          <dt>Дата</dt>
          <dd>{transaction.date}</dd>
          <dt>Комментарий</dt>
          <dd>{transaction.comment || '—'}</dd>
        </dl>
      )}

      <div className="actions">
        <button type="button" onClick={() => setEditing((v) => !v)}>
          {editing ? 'Отмена' : 'Редактировать'}
        </button>
        <button type="button" className="danger" onClick={handleDelete}>Удалить</button>
      </div>
    </>
  );
}
