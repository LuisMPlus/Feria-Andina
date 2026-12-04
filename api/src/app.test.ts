import { describe, it, expect } from 'vitest';
import type { AddressInfo } from 'node:net';
import { app } from './app.js';

describe('API Feria Andina', () => {
  it('responde { ok: true } en GET /health', async () => {
    const server = app.listen(0);

    try {
      const { port } = server.address() as AddressInfo;
      const response = await fetch(`http://127.0.0.1:${port}/health`);
      const body = (await response.json()) as { ok: boolean };

      expect(response.status).toBe(200);
      expect(body).toEqual({ ok: true });
    } finally {
      server.close();
    }
  });
});
