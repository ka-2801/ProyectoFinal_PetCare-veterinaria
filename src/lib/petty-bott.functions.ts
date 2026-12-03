import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { responderPettyBott } from "./petty-bott.server";

const esquema = z.object({
  mensajes: z
    .array(z.object({ rol: z.enum(["usuario", "asistente"]), texto: z.string().min(1).max(1200) }))
    .min(1)
    .max(16),
  contexto: z.string().max(400),
});

/** Pregunta a Petty-Bott. Si la IA no responde devuelve { ok: false } y el chat usa sus reglas locales. */
export const preguntarPettyBott = createServerFn({ method: "POST" })
  .inputValidator((d) => esquema.parse(d))
  .handler(async ({ data }) => responderPettyBott(data.mensajes, data.contexto));
