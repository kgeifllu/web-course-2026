import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoItem from '../TodoItem.jsx';

const todo = { id: 42, text: 'Сдать лабу', completed: false };

describe('TodoItem', () => {
  it('вызывает onDelete с правильным id при клике на "Удалить"', async () => {
    const onDelete = vi.fn();
    render(<TodoItem todo={todo} onToggle={() => {}} onDelete={onDelete} />);

    await userEvent.click(screen.getByRole('button', { name: 'Удалить' }));

    expect(onDelete).toHaveBeenCalledWith(42);
  });

  it('вызывает onToggle с правильным id при клике на чекбокс', async () => {
    const onToggle = vi.fn();
    render(<TodoItem todo={todo} onToggle={onToggle} onDelete={() => {}} />);

    await userEvent.click(screen.getByRole('checkbox'));

    expect(onToggle).toHaveBeenCalledWith(42);
  });
});
