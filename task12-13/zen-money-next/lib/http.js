import { NextResponse } from 'next/server';

export const json = (body, status = 200) => NextResponse.json(body, { status });
export const fail = (status, error) => NextResponse.json({ error }, { status });

export function handle(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (e) {
      console.error(e);
      return fail(500, 'Внутренняя ошибка сервера');
    }
  };
}

export async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
