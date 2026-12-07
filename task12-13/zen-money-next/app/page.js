'use client';

import { useCallback, useEffect, useState } from 'react';
import { getCategories, getTransactions, deleteTransaction } from '@/lib/api';
import Summary from '@/components/Summary';
import Filters from '@/components/Filters';
import TransactionList from '@/components/TransactionList';

const EMPTY_FILTERS = { type: '', category_id: '', from: '', to: '' };

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories().then(setCategories).catch((e) => setError(e.message));
  }, []);

  const load = useCallback(async () => {
    try {
      setTransactions(await getTransactions(filters));
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id) => {
    try {
      await deleteTransaction(id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <h1>Операции</h1>
      <Summary transactions={transactions} />
      <Filters categories={categories} filters={filters} onChange={setFilters} />
      {error && <p className="error">{error}</p>}
      {loading ? <p className="empty">Загрузка…</p> : (
        <TransactionList transactions={transactions} onDelete={handleDelete} />
      )}
    </>
  );
}
