/**
 * Cliente da BrasilAPI (feriados nacionais).
 * Documentação: https://brasilapi.com.br/docs
 * Endpoint: GET https://brasilapi.com.br/api/feriados/v1/{ano}
 *
 * A chamada é feita SEMPRE pelo backend — o frontend nunca fala com a BrasilAPI.
 */

const BASE_URL = 'https://brasilapi.com.br/api/feriados/v1';
const TIMEOUT_MS = 8000;

/**
 * Busca os feriados de um ano.
 * Lança erro em caso de falha de rede, timeout ou resposta inesperada;
 * quem chama decide como tratar (o calendário nunca deve quebrar por isso).
 */
export async function fetchHolidaysByYear(year) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${BASE_URL}/${year}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`BrasilAPI respondeu ${response.status}`);
    }

    const payload = await response.json();

    if (!Array.isArray(payload)) {
      throw new Error('Formato inesperado na resposta da BrasilAPI.');
    }

    // Valida e normaliza cada item
    return payload
      .filter((item) => item && typeof item.date === 'string' && typeof item.name === 'string')
      .map((item) => ({
        date: item.date.slice(0, 10),
        name: item.name,
        type: item.type ?? 'national',
      }));
  } finally {
    clearTimeout(timer);
  }
}
