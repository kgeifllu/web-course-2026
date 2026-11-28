// Фильтры списка задач.
// Чтобы добавить новый фильтр, достаточно дописать объект в этот массив —
// остальной код менять не нужно
export const FILTERS = [
  { id: 'all', label: 'Все', test: () => true },
  { id: 'active', label: 'Активные', test: todo => !todo.completed },
  { id: 'completed', label: 'Завершённые', test: todo => todo.completed },
];