import { z } from "zod";
import { HttpError } from "../utils/httpError.js";

const holidaysSchema = z.array(
  z.object({ date: z.iso.date(), name: z.string().max(150), type: z.string().max(30) })
);

//O limite de 5 segundos evita espera infinita, e o Zod confere se a resposta veio no formato esperado.

export async function fetchHolidays(year) {
  try {
    const response = await fetch(`https://brasilapi.com.br/api/feriados/v1/${year}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`BrasilAPI respondeu ${response.status}`);
    return holidaysSchema.parse(await response.json());
  } catch (error) {
    console.error("Falha na BrasilAPI:", error.message);
    throw new HttpError(502, "Não foi possível obter os feriados agora.");
  }
}