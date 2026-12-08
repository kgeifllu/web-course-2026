// Отрисовка. Модуль ничего не запрашивает у сервера, только показывает данные.
const $ = id => document.getElementById(id);
const TYPE_LABELS = { income: 'Доход', expense: 'Расход' };

const formatMoney = n => n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₽';

export function showMessage(text, isOk = false) {
  const box = $('message');
  box.textContent = text;
  box.className = isOk ? 'message message--ok' : 'message';
  box.hidden = false;
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => (box.hidden = true), 4000);
}

function fillSelect(select, options, selectedValue) {
  select.innerHTML = '';
  for (const { value, label } of options) {
    select.append(new Option(label, value));
  }
  if (selectedValue !== undefined) select.value = selectedValue;
}

// Категории для формы — только выбранного типа
export function renderFormCategories(categories, type, selectedId) {
  const options = categories
    .filter(c => c.type === type)
    .map(c => ({ value: c.id, label: c.name }));
  fillSelect($('f-category'), options, selectedId !== undefined ? String(selectedId) : undefined);
}

export function renderFilterCategories(categories, selectedId = '') {
  const options = [{ value: '', label: 'Все' }].concat(
    categories.map(c => ({ value: c.id, label: `${c.name} (${TYPE_LABELS[c.type].toLowerCase()})` }))
  );
  fillSelect($('flt-category'), options, String(selectedId));
}

export function renderSummary(transactions) {
  const sum = type => transactions.filter(t => t.type === type).reduce((acc, t) => acc + t.amount, 0);
  const income = sum('income');
  const expense = sum('expense');
  $('sum-income').textContent = formatMoney(income);
  $('sum-expense').textContent = formatMoney(expense);
  $('sum-balance').textContent = formatMoney(income - expense);
}

export function renderTransactions(transactions, { onEdit, onDelete }) {
  const list = $('list');
  list.innerHTML = '';

  if (transactions.length === 0) {
    list.innerHTML = '<li class="empty">Операций нет. Добавьте первую слева.</li>';
    return;
  }

  for (const tx of transactions) {
    const li = document.createElement('li');
    li.className = `item item--${tx.type}`;

    const info = document.createElement('div');
    info.className = 'item__info';
    const title = document.createElement('div');
    title.textContent = tx.category_name;
    const meta = document.createElement('div');
    meta.className = 'item__meta';
    meta.textContent = [tx.date, tx.comment].filter(Boolean).join(' · ');
    info.append(title, meta);

    const amount = document.createElement('span');
    amount.className = 'item__amount';
    amount.textContent = (tx.type === 'income' ? '+' : '−') + formatMoney(tx.amount);

    const editBtn = document.createElement('button');
    editBtn.className = 'secondary';
    editBtn.textContent = 'Изменить';
    editBtn.addEventListener('click', () => onEdit(tx));

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Удалить';
    delBtn.addEventListener('click', () => onDelete(tx.id));

    li.append(info, amount, editBtn, delBtn);
    list.append(li);
  }
}

// Форма в режиме добавления или редактирования
export function setFormMode(editing) {
  $('form-title').textContent = editing ? 'Изменить операцию' : 'Новая операция';
  $('f-submit').textContent = editing ? 'Сохранить' : 'Добавить';
  $('f-cancel').hidden = !editing;
}

export function fillTransactionForm(tx) {
  $('f-type').value = tx.type;
  // категории перерисовываются в main.js, здесь только значения
  $('f-amount').value = tx.amount;
  $('f-date').value = tx.date;
  $('f-comment').value = tx.comment || '';
}

export function resetTransactionForm() {
  $('tx-form').reset();
  $('f-date').value = new Date().toISOString().slice(0, 10);
}
