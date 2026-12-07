import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoForm from '../TodoForm.jsx';

describe('TodoForm', () => {
  it('рендерит поле ввода и кнопку', () => {
    render(<TodoForm onAdd={() => {}} />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument();
  });

  it('вызывает onAdd с введённым текстом и очищает поле', async () => {
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'Написать тесты');
    await userEvent.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith('Написать тесты');
    expect(input).toHaveValue('');
  });

  it('не вызывает onAdd для пустого ввода', async () => {
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);
    await userEvent.click(screen.getByRole('button', { name: 'Добавить' }));
    expect(onAdd).not.toHaveBeenCalled();
  });
});
