import * as Category from '@/models/categoryModel';
import { json, fail, handle, readBody } from '@/lib/http';

export const list = handle(async () => json(Category.getAll()));

export const create = handle(async (request) => {
  const body = await readBody(request);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const type = body?.type;

  if (!name) return fail(400, 'Название категории обязательно');
  if (type !== 'income' && type !== 'expense') {
    return fail(400, 'Тип должен быть income или expense');
  }
  return json(Category.create({ name, type }), 201);
});
