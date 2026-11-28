// main.js — точка входа: хранит состояние и связывает api.js и ui.js

import * as api from './api.js';
import * as ui from './ui.js';

const STORAGE_KEYS = {
  filters: 'zen-money-filters',
  theme: 'zen-money-theme'
};

// Состояние приложения. Сами данные хранятся на сервере, здесь — только загруженная копия
const state = {
  categories: [],
  transactions: [],
  editingId: null, // id операции, которую редактируем; null — добавляем новую
  theme: 'light'
};

// localStorage — только для настроек интерфейса (последний фильтр и тема)
function loadSetting(key, defaultValue) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (err) {
    return defaultValue;
  }
}

function saveSetting(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // если localStorage недоступен, просто не сохраняем настройку
  }
}

async function loadCategories() {
  try {
    state.categories = await api.getCategories();
    ui.renderFilterCategories(state.categories);
    ui.renderFormCategories(state.categories);
  } catch (err) {
    ui.showMessage(err.message);
  }
}

async function loadTransactions() {
  const filters = ui.readFilters();
  saveSetting(STORAGE_KEYS.filters, filters);

  try {
    state.transactions = await api.getTransactions(filters);
    ui.renderTransactions(state.transactions, startEdit, removeTransaction);
    ui.renderSummary(state.transactions);
  } catch (err) {
    ui.showMessage(err.message);
  }
}

// Клиентская проверка — чтобы не отправлять на сервер явно пустую форму.
// Сервер всё равно проверяет данные сам
function validateTransaction(data) {
  if (!(data.amount > 0)) {
    return 'Введите сумму больше 0';
  }
  if (!data.category_id) {
    return 'Выберите категорию (если список пуст — создайте категорию этого типа)';
  }
  if (!data.date) {
    return 'Выберите дату';
  }
  return null;
}

async function handleTransactionSubmit(event) {
  event.preventDefault();

  const data = ui.readTransactionForm();
  const error = validateTransaction(data);
  if (error) {
    ui.showMessage(error);
    return;
  }

  try {
    if (state.editingId === null) {
      await api.createTransaction(data);
      ui.showMessage('Операция добавлена', 'success');
    } else {
      await api.updateTransaction(state.editingId, data);
      ui.showMessage('Операция обновлена', 'success');
    }
    stopEdit();
    await loadTransactions();
  } catch (err) {
    ui.showMessage(err.message);
  }
}

function startEdit(transaction) {
  state.editingId = transaction.id;
  ui.fillTransactionForm(transaction, state.categories);
}

function stopEdit() {
  state.editingId = null;
  ui.resetTransactionForm(state.categories);
}

async function removeTransaction(id) {
  if (!confirm('Удалить эту операцию?')) {
    return;
  }

  try {
    await api.deleteTransaction(id);
    if (state.editingId === id) {
      stopEdit();
    }
    ui.showMessage('Операция удалена', 'success');
    await loadTransactions();
  } catch (err) {
    ui.showMessage(err.message);
  }
}

async function handleCategorySubmit(event) {
  event.preventDefault();

  const data = ui.readCategoryForm();
  if (data.name === '') {
    ui.showMessage('Введите название категории');
    return;
  }

  try {
    await api.createCategory(data);
    ui.resetCategoryForm();
    ui.showMessage('Категория создана', 'success');
    await loadCategories();
  } catch (err) {
    ui.showMessage(err.message);
  }
}

function resetFilters() {
  ui.setFilters({});
  loadTransactions();
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  ui.applyTheme(state.theme);
  saveSetting(STORAGE_KEYS.theme, state.theme);
}

async function init() {
  state.theme = loadSetting(STORAGE_KEYS.theme, 'light');
  ui.applyTheme(state.theme);

  ui.bindEvents({
    onTransactionSubmit: handleTransactionSubmit,
    onCancelEdit: stopEdit,
    onTypeChange: () => ui.renderFormCategories(state.categories),
    onCategorySubmit: handleCategorySubmit,
    onFiltersChange: loadTransactions,
    onResetFilters: resetFilters,
    onThemeToggle: toggleTheme
  });

  await loadCategories();
  ui.setFilters(loadSetting(STORAGE_KEYS.filters, {}));
  stopEdit();
  await loadTransactions();
}

init();
