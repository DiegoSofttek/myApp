import { describe, expect, it, vi } from 'vitest';
import { convertTimestampToDate, formatDate } from './utils';

describe('utilidades de fechas', () => {
  it('convierte los segundos y nanosegundos de Firebase en un objeto Date', () => {
    const timestamp = { seconds: 1_700_000_000, nanoseconds: 123_000_000 };

    const result = convertTimestampToDate(timestamp);

    expect(result).toBeInstanceOf(Date);
    expect(result.getTime()).toBe(1_700_000_000_123);
  });

  it('formatea la fecha con la configuración regional española y las opciones legibles', () => {
    const date = new Date('2024-05-06T09:07:00.000Z');
    const toLocaleDateString = vi.spyOn(date, 'toLocaleDateString').mockReturnValue('6 de mayo de 2024, 09:07');

    const result = formatDate(date);

    expect(result).toBe('6 de mayo de 2024, 09:07');
    expect(toLocaleDateString).toHaveBeenCalledWith('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    toLocaleDateString.mockRestore();
  });
});
