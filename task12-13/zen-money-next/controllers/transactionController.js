import * as Transaction from '@/models/transactionModel';
import * as Category from '@/models/categoryModel';
import { json, fail, handle, readBody } from '@/lib/http';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validate(body) {
  if (!body || typeof body !== 'object') return { error: 'Тело запроса должно быть JSON' };

  const amount = Number(body.amount);
  if (body.amount === '' || body.amount == null || !Number.isFinite(amount) || amount <= 0) {
    return { error: 'Сумма должна быть числом больше 0' };
  }
  const categoryId = parseId(body.category_id);
  if (!categoryId || !Category.getById(categoryId)) {
    return { error: 'Категория не найдена' };
  }
  const date = typeof body.date === 'string' ? body.date : '';
  if (!DATE_RE.test(date) || Number.isNaN(Date.parse(date))) {
    return { error: 'Дата должна быть в формате ГГГГ-ММ-ДД' };
  }
  const comment = typeof body.comment === 'string' ? body.comment.trim() : '';
  return { data: { amount, category_id: categoryId, date, comment } };
}

export const list = handle(async (request) => {
  const p = new URL(request.url).searchParams;
  const type = p.get('type');
  if (type && type !== 'income' && type !== 'expense') {
    return fail(400, 'Некорректный параметр type');
  }
  return json(
    Transaction.getAll({
      categoryId: parseId(p.get('category_id')),
      type,
      from: p.get('from'),
      to: p.get('to'),
    })
  );
});

export const create = handle(async (request) => {
  const { data, error } = validate(await readBody(request));
  if (error) return fail(400, error);
  return json(Transaction.create(data), 201);
});

export const get = handle(async (_request, { params }) => {
  const id = parseId((await params).id);
  const item = id && Transaction.getById(id);
  return item ? json(item) : fail(404, 'Операция не найдена');
});

export const update = handle(async (request, { params }) => {
  const id = parseId((await params).id);
  if (!id) return fail(404, 'Операция не найдена');
  const { data, error } = validate(await readBody(request));
  if (error) return fail(400, error);
  const item = Transaction.update(id, data);
  return item ? json(item) : fail(404, 'Операция не найдена');
});

export const remove = handle(async (_request, { params }) => {
  const id = parseId((await params).id);
  if (!id || !Transaction.remove(id)) return fail(404, 'Операция не найдена');
  return json({ success: true });
});
