const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export async function obtenerJson<T>(ruta: string, token?: string): Promise<T> {
  const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!respuesta.ok) {
    const detalle = (await respuesta.json().catch(() => ({}))) as {
      error?: string;
    };
    throw new Error(detalle.error ?? `Error HTTP ${respuesta.status}`);
  }
  return (await respuesta.json()) as T;
}

export async function enviarJson<TBody, TResp>(
  ruta: string,
  metodo: 'POST' | 'PATCH' | 'PUT',
  body: TBody,
  token?: string
): Promise<TResp> {
  const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  if (!respuesta.ok) {
    const detalle = (await respuesta.json().catch(() => ({}))) as {
      error?: string;
    };
    throw new Error(detalle.error ?? `Error HTTP ${respuesta.status}`);
  }
  return (await respuesta.json()) as TResp;
}

export async function eliminarJson(ruta: string, token: string): Promise<void> {
  const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!respuesta.ok) {
    const detalle = (await respuesta.json().catch(() => ({}))) as {
      error?: string;
    };
    throw new Error(detalle.error ?? `Error HTTP ${respuesta.status}`);
  }
}
