/**
 * Serviço centralizado de comunicação com a API.
 * Nenhum componente deve chamar fetch() diretamente.
 *
 * Base relativa: em desenvolvimento o proxy do Vite encaminha /api para o backend;
 * em produção o mesmo caminho é reescrito para a API publicada.
 */
const BASE_URL = import.meta.env.VITE_API_BASE || '/api/v1';

export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }

  /** Mensagem do primeiro campo inválido, útil em formulários. */
  get firstFieldMessage() {
    return this.errors?.[0]?.message ?? this.message;
  }
}

export async function apiFetch(path, { method = 'GET', body, query, signal } = {}) {
  // Só monta a query string quando existe algum parâmetro de verdade,
  // evitando URLs como /projects? (query vazia também não passa pelo filtro).
  const params = query
    ? Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '')
    : [];
  const search = params.length ? `?${new URLSearchParams(params)}` : '';

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}${search}`, {
      method,
      signal,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Não foi possível conectar ao servidor. Verifique se a API está rodando.', 0);
  }

  const payload = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    // Sessão expirada/inválida: avisa o AuthContext para limpar o estado
    if (response.status === 401) window.dispatchEvent(new Event('atentah:unauthorized'));
    throw new ApiError(payload?.message ?? 'Não foi possível concluir a operação.', response.status, payload?.errors ?? []);
  }

  return payload?.data ?? null;
}
