// Фильтры списка задач.
// Чтобы добавить новый фильтр, достаточно дописать объект в этот массив —
// остальной код менять не нужно
export const FILTERS = [
  { id: 'all', label: 'Все', test: () => true },
  { id: 'active', label: 'Активные', test: todo => !todo.completed },
  { id: 'completed', label: 'Завершённые', test: todo => todo.completed },
];


// Сортировки. Новая сортировка добавляется так же — одним объектом в массив
export const SORTS = [
  { id: 'newest', label: 'Сначала новые', compare: (a, b) => b.createdAt - a.createdAt },
  { id: 'oldest', label: 'Сначала старые', compare: (a, b) => a.createdAt - b.createdAt },
  { id: 'az', label: 'По алфавиту А→Я', compare: (a, b) => a.text.localeCompare(b.text, 'ru') },
  { id: 'za', label: 'По алфавиту Я→А', compare: (a, b) => b.text.localeCompare(a.text, 'ru') },
];