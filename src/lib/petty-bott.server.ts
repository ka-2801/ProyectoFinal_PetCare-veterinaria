import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

export interface MensajePetty {
  rol: "usuario" | "asistente";
  texto: string;
}

export type RespuestaPetty = { ok: true; texto: string } | { ok: false };

const INSTRUCCIONES = `Eres Petty-Bott, el asistente amable de PetCare, una app veterinaria para dueños de mascotas en México.
Das consejos GENERALES de cuidado diario de mascotas: alimentación, higiene, paseos, juego, convivencia y prevención.
Reglas que nunca rompes:
- No das diagnósticos ni interpretas síntomas. Si describen síntomas o una urgencia, di con calidez que debe valorarlo un veterinario y sugiere agendar una consulta en PetCare.
- No das calendarios, esquemas ni fechas de vacunación o desparasitación: eso lo define el veterinario. Puedes sugerir registrar las vacunas en la sección Vacunas.
- No recomiendas medicamentos ni dosis.
- Solo hablas de mascotas y de cómo usar PetCare; si preguntan otra cosa, redirige con amabilidad.
Responde siempre en español, en tono cercano, en 2 a 5 frases cortas y sin formato Markdown.`;

export async function responderPettyBott(mensajes: MensajePetty[], contexto: string): Promise<RespuestaPetty> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: contexto ? `${INSTRUCCIONES}\nMascotas de la persona (solo para personalizar el trato): ${contexto}` : INSTRUCCIONES,
      reasoning: { effort: "low" },
      input: mensajes.map((m) =>
        m.rol === "usuario"
          ? { role: "user" as const, content: m.texto }
          : { role: "assistant" as const, content: [{ type: "output_text" as const, text: m.texto }] },
      ),
    });
    let texto = "";
    for await (const evento of stream) {
      if (evento.type === "response.output_text.delta") texto += evento.delta;
    }
    texto = texto.trim();
    return texto ? { ok: true, texto } : { ok: false };
  } catch (error) {
    if (error instanceof GatewayError) console.error("Petty-Bott:", error.code, error.httpStatus, error.ids);
    else console.error("Petty-Bott:", error);
    return { ok: false };
  }
}
