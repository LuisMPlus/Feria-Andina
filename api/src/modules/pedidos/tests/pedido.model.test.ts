import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pool } from '../../../config/db.js';
import { listarPedidosCabeceraPorCooperativa } from '../models/pedido.model.js';

vi.mock('../../../config/db.js', () => ({
  pool: {
    query: vi.fn(),
  },
}));

const COOP_ID = '550e8400-e29b-41d4-a716-446655440000';

describe('pedido.model - listarPedidosCabeceraPorCooperativa', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('filtra por fecha local de Argentina y ordena por prioridad de estado en SQL', async () => {
    const mockQuery = vi.mocked(pool.query);
    mockQuery.mockResolvedValueOnce({ rows: [] } as never);

    await listarPedidosCabeceraPorCooperativa(COOP_ID, {
      fecha: '2026-12-11',
      orden: 'estado',
    });

    expect(mockQuery).toHaveBeenCalledTimes(1);
    const [sql, params] = mockQuery.mock.calls[0] as unknown as [
      string,
      unknown[],
    ];
    expect(sql).toContain(
      "(fecha_creacion AT TIME ZONE 'America/Argentina/Buenos_Aires')::date = $2::date"
    );
    expect(sql).toContain("WHEN 'pendiente' THEN 1");
    expect(sql).toContain("WHEN 'preparado' THEN 2");
    expect(sql).toContain("WHEN 'entregado' THEN 3");
    expect(sql).toContain('fecha_creacion ASC');
    expect(params).toEqual([COOP_ID, '2026-12-11']);
  });
});
