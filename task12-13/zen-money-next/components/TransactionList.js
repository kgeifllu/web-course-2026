'use client';

import Link from 'next/link';
import { formatMoney } from '@/lib/format';

export default function TransactionList({ transactions, onDelete }) {
  if (transactions.length === 0) return <p className="empty">Операций пока нет</p>;

  return (
    <ul className="list">
      {transactions.map((t) => (
        <li key={t.id} className={`item ${t.type}`}>
          <Link href={`/transaction/${t.id}`} className="item-main">
            <span className="item-title">{t.category_name}</span>
            <span className="item-meta">{t.date}{t.comment ? ` · ${t.comment}` : ''}</span>
          </Link>
          <strong className={t.type}>
            {t.type === 'income' ? '+' : '−'}{formatMoney(t.amount)}
          </strong>
          <button type="button" className="danger" onClick={() => onDelete(t.id)}>
            Удалить
          </button>
        </li>
      ))}
    </ul>
  );
}
