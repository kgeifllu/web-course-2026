import * as api from './api.js';
import * as ui from './ui.js';

const $ = id => document.getElementById(id);

const state = { categories: [], editingId: null };

// ---------- localStorage: только настройки интерфейса ----------
const FILTERS_KEY = 'zen-filters';
const THEME_KEY = 'zen-theme';

function loadFilters() {
  try { return JSON.parse(localStorage.getItem(FILTERS_KEY)) || {}; } catch { return {}; }
}
function saveFilters(filters) {
  localStorage.setItem(FILTERS_KEY, JSON.stringify(filters));
}
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('theme-btn').textContent = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
  localStorage.setItem(THEME_KEY, theme);
}

// ---------- Фильтры ----------
function readFilters() {
  return {
    type: $('flt-type').value,
    category_id: $('flt-category').value,
    from: $('flt-from').value,
    to: $('flt-to').value,
  };
}

// ---------- Загрузка данных ----------
async function refreshCategories() {
  state.categories = await api.getCategories();
  ui.renderFormCategories(state.categories, $('f-type').value);
  ui.renderFilterCategories(state.categories, $('flt-category').value);
}

async function refreshTransactions() {
  try {
    const filters = readFilters();
    saveFilters(filters);
    // Фильтрует сервер: параметры уходят в URL, а не применяются через .filter()
    const transactions = await api.getTransactions(filters);
    ui.renderTransactions(transactions, { onEdit: startEdit, onDelete: removeTransaction });
    ui.renderSummary(transactions);
  } catch (err) {
    ui.showMessage(err.message);
  }
}

// ---------- Форма операции ----------
function validateTransactionForm() {
  const amount = Number($('f-amount').value);
  if (!$('f-amount').value || !(amount > 0)) return 'Введите сумму больше 0';
  if (!$('f-category').value) return 'Выберите категорию (или создайте свою)';
  if (!$('f-date').value) return 'Укажите дату';
  return null;
}

async function onSubmitTransaction(event) {
  event.preventDefault();
  const problem = validateTransactionForm();
  if (problem) return ui.showMessage(problem);

  const tx = {
    amount: Number($('f-amount').value),
    category_id: Number($('f-category').value),
    date: $('f-date').value,
    comment: $('f-comment').value.trim(),
  };

  try {
    if (state.editingId) {
      await api.updateTransaction(state.editingId, tx);
      ui.showMessage('Операция обновлена', true);
    } else {
      await api.createTransaction(tx);
      ui.showMessage('Операция добавлена', true);
    }
    stopEdit();
    await refreshTransactions();
  } catch (err) {
    ui.showMessage(err.message);
  }
}

function startEdit(tx) {
  state.editingId = tx.id;
  ui.setFormMode(true);
  ui.fillTransactionForm(tx);
  ui.renderFormCategories(state.categories, tx.type, tx.category_id);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function stopEdit() {
  state.editingId = null;
  ui.setFormMode(false);
  ui.resetTransactionForm();
  ui.renderFormCategories(state.categories, $('f-type').value);
}

async function removeTransaction(id) {
  if (!confirm('Удалить операцию?')) return;
  try {
    await api.deleteTransaction(id);
    if (state.editingId === id) stopEdit();
    ui.showMessage('Операция удалена', true);
    await refreshTransactions();
  } catch (err) {
    ui.showMessage(err.message);
  }
}

// ---------- Форма категории ----------
async function onSubmitCategory(event) {
  event.preventDefault();
  const name = $('c-name').value.trim();
  if (!name) return ui.showMessage('Введите название категории');

  try {
    await api.createCategory({ name, type: $('c-type').value });
    $('c-name').value = '';
    await refreshCategories();
    ui.showMessage('Категория создана', true);
  } catch (err) {
    ui.showMessage(err.message);
  }
}

// ---------- Запуск ----------
async function init() {
  applyTheme(localStorage.getItem(THEME_KEY) || 'light');

  const saved = loadFilters();
  $('flt-type').value = saved.type || '';
  $('flt-from').value = saved.from || '';
  $('flt-to').value = saved.to || '';

  ui.resetTransactionForm();

  try {
    await refreshCategories();
    // фильтр по категории можно вернуть только после загрузки списка категорий
    if (saved.category_id) $('flt-category').value = saved.category_id;
  } catch (err) {
    ui.showMessage(err.message);
  }
  await refreshTransactions();
}

$('tx-form').addEventListener('submit', onSubmitTransaction);
$('f-cancel').addEventListener('click', stopEdit);
$('f-type').addEventListener('change', () => ui.renderFormCategories(state.categories, $('f-type').value));
$('cat-form').addEventListener('submit', onSubmitCategory);
$('filters').addEventListener('change', refreshTransactions);
$('flt-reset').addEventListener('click', () => {
  $('filters').reset();
  refreshTransactions();
});
$('theme-btn').addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

init();
