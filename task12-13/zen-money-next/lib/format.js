export const formatMoney = (value) =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' }).format(value);

export function getSummary(transactions) {
  const sum = (type) =>
    transactions.filter((t) => t.type === type).reduce((acc, t) => acc + t.amount, 0);
  const income = sum('income');
  const expense = sum('expense');
  return { income, expense, balance: income - expense };
}
