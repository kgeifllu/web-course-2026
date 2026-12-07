import { describe, it, expect } from 'vitest';
import {
  FILTERS,
  SORTS,
  createTodo,
  toggleTodo,
  removeTodo,
  filterTodos,
  sortTodos,
  getStats,
} from '../todoModel.js';

const sample = [
  { id: 1, text: 'Яблоко', completed: false, createdAt: 100 },
  { id: 2, text: 'Арбуз', completed: true, createdAt: 300 },
  { id: 3, text: 'Банан', completed: false, createdAt: 200 },
];

describe('filterTodos', () => {
  it('возвращает все задачи для фильтра "все"', () => {
    expect(filterTodos(sample, FILTERS.ALL)).toHaveLength(3);
  });

  it('возвращает только активные задачи', () => {
    expect(filterTodos(sample, FILTERS.ACTIVE).map((t) => t.id)).toEqual([1, 3]);
  });

  it('возвращает только завершённые задачи', () => {
    expect(filterTodos(sample, FILTERS.COMPLETED).map((t) => t.id)).toEqual([2]);
  });

  it('возвращает пустой список, если совпадений нет', () => {
    const allActive = sample.map((t) => ({ ...t, completed: false }));
    expect(filterTodos(allActive, FILTERS.COMPLETED)).toEqual([]);
  });
});

describe('sortTodos', () => {
  it('сортирует по алфавиту А→Я', () => {
    expect(sortTodos(sample, SORTS.AZ).map((t) => t.text)).toEqual(['Арбуз', 'Банан', 'Яблоко']);
  });

  it('сортирует по алфавиту Я→А', () => {
    expect(sortTodos(sample, SORTS.ZA).map((t) => t.text)).toEqual(['Яблоко', 'Банан', 'Арбуз']);
  });

  it('сортирует сначала новые и сначала старые', () => {
    expect(sortTodos(sample, SORTS.NEW).map((t) => t.id)).toEqual([2, 3, 1]);
    expect(sortTodos(sample, SORTS.OLD).map((t) => t.id)).toEqual([1, 3, 2]);
  });

  it('не мутирует исходный массив', () => {
    const copy = [...sample];
    sortTodos(sample, SORTS.AZ);
    expect(sample).toEqual(copy);
  });

  it('корректно обрабатывает пустой массив', () => {
    expect(sortTodos([], SORTS.AZ)).toEqual([]);
  });
});

describe('createTodo', () => {
  it('создаёт задачу с обрезанным текстом', () => {
    const todo = createTodo('  Купить хлеб  ', 7);
    expect(todo).toMatchObject({ id: 7, text: 'Купить хлеб', completed: false });
  });

  it('возвращает null для пустой строки и некорректных данных', () => {
    expect(createTodo('   ')).toBeNull();
    expect(createTodo('')).toBeNull();
    expect(createTodo(undefined)).toBeNull();
  });
});

describe('toggleTodo / removeTodo / getStats', () => {
  it('переключает только нужную задачу', () => {
    const result = toggleTodo(sample, 1);
    expect(result.find((t) => t.id === 1).completed).toBe(true);
    expect(result.find((t) => t.id === 3).completed).toBe(false);
  });

  it('удаляет задачу по id', () => {
    expect(removeTodo(sample, 2).map((t) => t.id)).toEqual([1, 3]);
  });

  it('считает осталось и выполнено', () => {
    expect(getStats(sample)).toEqual({ left: 2, done: 1 });
    expect(getStats([])).toEqual({ left: 0, done: 0 });
  });
});
