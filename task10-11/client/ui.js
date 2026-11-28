// ui.js — всё, что связано со страницей: отрисовка и чтение данных из полей

let messageTimer = null;

// Сегодняшняя дата в формате ГГГГ-ММ-ДД по местному времени
// (toISOString даёт время по UTC, поэтому сначала сдвигаем на часовой пояс)
function today() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

// Заполнить выпадающий список категориями, по возможности оставив выбранное значение
function fillCategorySelect(select, categories, emptyText) {
  const current = select.value;
  select.innerHTML = '';
  if (emptyText) {
    select.append(new Option(emptyText, ''));
  }
  categories.forEach(category => {
    select.append(new Option(category.name, category.id));
  });
  select.value = current;
  if (select.selectedIndex === -1) {
    select.selectedIndex = 0;
  }
}

function createButton(text, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.className = className;
  button.addEventListener('click', onClick);
  return button;
}

// Одна операция в списке
function createTransactionItem(transaction, onEdit, onDelete) {
  const item = document.createElement('li');
  item.className = `item item--${transaction.type}`;

  const info = document.createElement('div');
  info.className = 'item-info';

  const amount = document.createElement('strong');
  amount.className = transaction.type; // класс income или expense задаёт цвет
  const sign = transaction.type === 'income' ? '+' : '−';
  amount.textContent = `${sign}${transaction.amount.toFixed(2)}`;

  const details = document.createElement('span');
  details.textContent = `${transaction.category_name} · ${transaction.date}`;

  const comment = document.createElement('small');
  comment.textContent = transaction.comment || '';

  info.append(amount, details, comment);

  const actions = document.createElement('div');
  actions.className = 'item-actions';
  actions.append(
    createButton('Изменить', 'secondary', () => onEdit(transaction)),
    createButton('Удалить', 'danger', () => onDelete(transaction.id))
  );

  item.append(info, actions);
  return item;
}

function sumByType(transactions, type) {
  return transactions
    .filter(transaction => transaction.type === type)
    .reduce((sum, transaction) => sum + transaction.amount, 0);
}

// Подключить обработчики событий; сами функции-обработчики передаёт main.js
export function bindEvents(handlers) {
  document.getElementById('transaction-form').addEventListener('submit', handlers.onTransactionSubmit);
  document.getElementById('cancel-edit-btn').addEventListener('click', handlers.onCancelEdit);
  document.getElementById('type').addEventListener('change', handlers.onTypeChange);
  document.getElementById('category-form').addEventListener('submit', handlers.onCategorySubmit);
  document.getElementById('filters').addEventListener('change', handlers.onFiltersChange);
  document.getElementById('reset-filters-btn').addEventListener('click', handlers.onResetFilters);
  document.getElementById('theme-btn').addEventListener('click', handlers.onThemeToggle);
}

// В форме показываем только категории выбранного типа (доход или расход)
export function renderFormCategories(categories) {
  const type = document.getElementById('type').value;
  const suitable = categories.filter(category => category.type === type);
  fillCategorySelect(document.getElementById('category'), suitable, null);
}

export function renderFilterCategories(categories) {
  fillCategorySelect(document.getElementById('filter-category'), categories, 'Все категории');
}

export function renderTransactions(transactions, onEdit, onDelete) {
  const list = document.getElementById('transactions-list');
  list.innerHTML = '';

  if (transactions.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'Операций нет';
    list.append(empty);
    return;
  }

  transactions.forEach(transaction => {
    list.append(createTransactionItem(transaction, onEdit, onDelete));
  });
}

// Сводка считается на клиенте по загруженному списку
export function renderSummary(transactions) {
  const income = sumByType(transactions, 'income');
  const expense = sumByType(transactions, 'expense');
  const balance = income - expense;

  document.getElementById('total-income').textContent = income.toFixed(2);
  document.getElementById('total-expense').textContent = expense.toFixed(2);

  const balanceEl = document.getElementById('balance');
  balanceEl.textContent = balance.toFixed(2);
  balanceEl.className = balance < 0 ? 'expense' : 'income';
}

export function readTransactionForm() {
  return {
    amount: Number(document.getElementById('amount').value),
    category_id: Number(document.getElementById('category').value),
    date: document.getElementById('date').value,
    comment: document.getElementById('comment').value.trim()
  };
}

// Перевести форму в режим редактирования и заполнить данными операции
export function fillTransactionForm(transaction, categories) {
  document.getElementById('type').value = transaction.type;
  renderFormCategories(categories);
  document.getElementById('category').value = transaction.category_id;
  document.getElementById('amount').value = transaction.amount;
  document.getElementById('date').value = transaction.date;
  document.getElementById('comment').value = transaction.comment || '';

  document.getElementById('form-title').textContent = 'Редактирование операции';
  document.getElementById('submit-btn').textContent = 'Сохранить';
  document.getElementById('cancel-edit-btn').classList.remove('hidden');
  document.getElementById('transaction-form').scrollIntoView({ behavior: 'smooth' });
}

// Вернуть форму в режим добавления новой операции
export function resetTransactionForm(categories) {
  document.getElementById('transaction-form').reset();
  document.getElementById('date').value = today();
  renderFormCategories(categories);

  document.getElementById('form-title').textContent = 'Новая операция';
  document.getElementById('submit-btn').textContent = 'Добавить';
  document.getElementById('cancel-edit-btn').classList.add('hidden');
}

export function readCategoryForm() {
  return {
    name: document.getElementById('category-name').value.trim(),
    type: document.getElementById('category-type').value
  };
}

export function resetCategoryForm() {
  document.getElementById('category-form').reset();
}

export function readFilters() {
  return {
    type: document.getElementById('filter-type').value,
    category_id: document.getElementById('filter-category').value,
    from: document.getElementById('filter-from').value,
    to: document.getElementById('filter-to').value
  };
}

export function setFilters(filters) {
  document.getElementById('filter-type').value = filters.type || '';
  document.getElementById('filter-category').value = filters.category_id || '';
  document.getElementById('filter-from').value = filters.from || '';
  document.getElementById('filter-to').value = filters.to || '';
}

// Сообщение сверху страницы; type: 'error' (красное) или 'success' (зелёное)
export function showMessage(text, type = 'error') {
  const box = document.getElementById('message');
  box.textContent = text;
  box.className = `message ${type}`;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => box.classList.add('hidden'), 4000);
}

export function applyTheme(theme) {
  document.body.classList.toggle('dark', theme === 'dark');
}