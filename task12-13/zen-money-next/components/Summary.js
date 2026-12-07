import { formatMoney, getSummary } from '@/lib/format';

export default function Summary({ transactions }) {
  const { income, expense, balance } = getSummary(transactions);

  return (
    <section className="summary">
      <div>
        <span>Доходы</span>
        <strong className="income">{formatMoney(income)}</strong>
      </div>
      <div>
        <span>Расходы</span>
        <strong className="expense">{formatMoney(expense)}</strong>
      </div>
      <div>
        <span>Баланс</span>
        <strong>{formatMoney(balance)}</strong>
      </div>
    </section>
  );
}
