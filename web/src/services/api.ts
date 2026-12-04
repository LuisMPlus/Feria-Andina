const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export async function obtenerJson<T>(ruta: string): Promise<T> {
  const respuesta = await fetch(`${API_BASE_URL}${ruta}`);
  if (!respuesta.ok) {
    const detalle = (await respuesta.json().catch(() => ({}))) as {
      error?: string;
    };
    throw new Error(detalle.error ?? `Error HTTP ${respuesta.status}`);
  }
  return (await respuesta.json()) as T;
}
