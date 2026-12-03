import { PawPrint, Send, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { preguntarPettyBott } from "@/lib/petty-bott.functions";
import { AVISO_PETTY, respuestaLocal } from "@/lib/petty-bott-reglas";
import { usePetCare } from "@/store/petcare-store";

interface Mensaje {
  rol: "usuario" | "asistente";
  texto: string;
}

const SALUDO = "¡Hola! Soy Petty-Bott 🐾 Puedo darte consejos generales de cuidado: alimentación, higiene, paseos y juego. ¿Qué quieres saber?";

/** Botón flotante con el chat de consejos. Si la IA no responde, usa reglas locales. */
export function PettyBott() {
  const { mascotas } = usePetCare();
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const entradaRef = useRef<HTMLInputElement>(null);
  const finRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (abierto) entradaRef.current?.focus();
  }, [abierto]);

  useEffect(() => {
    finRef.current?.scrollIntoView({ block: "end" });
  }, [mensajes, escribiendo]);

  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierto]);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const pregunta = texto.trim();
    if (!pregunta || escribiendo) return;
    const historial: Mensaje[] = [...mensajes, { rol: "usuario", texto: pregunta }];
    setMensajes(historial);
    setTexto("");
    setEscribiendo(true);

    let respuesta = "";
    try {
      const contexto = mascotas.map((m) => `${m.nombre} (${m.especie})`).join(", ").slice(0, 400);
      const resultado = await preguntarPettyBott({
        data: { mensajes: historial.slice(-14).map((m) => ({ rol: m.rol, texto: m.texto.slice(0, 1200) })), contexto },
      });
      if (resultado.ok) respuesta = resultado.texto;
    } catch {
      // Sin conexión o sin servidor: se usan las reglas locales.
    }
    if (!respuesta) respuesta = respuestaLocal(pregunta);

    setMensajes([...historial, { rol: "asistente", texto: respuesta }]);
    setEscribiendo(false);
  }

  return (
    <>
      {abierto ? (
        <section role="dialog" aria-label="Petty-Bott, asistente de cuidado de mascotas" className="fixed inset-x-3 bottom-40 z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-[2rem] bg-card shadow-lift sm:inset-x-auto sm:right-4 sm:w-96 lg:bottom-24">
          <header className="flex items-center justify-between gap-2 bg-primary px-4 py-3">
            <p className="flex items-center gap-2 font-display text-lg font-semibold">
              <PawPrint className="size-5" /> Petty-Bott
            </p>
            <Button size="icon" variant="ghost" className="size-9" aria-label="Cerrar chat" onClick={() => setAbierto(false)}>
              <X />
            </Button>
          </header>
          <p className="bg-accent px-4 py-2 text-xs font-bold">{AVISO_PETTY}.</p>
          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            <p className="max-w-[85%] rounded-3xl rounded-tl-md bg-muted px-4 py-2 text-sm">{SALUDO}</p>
            {mensajes.map((m, i) => (
              <p key={i} className={m.rol === "usuario" ? "ml-auto max-w-[85%] rounded-3xl rounded-tr-md bg-primary px-4 py-2 text-sm font-semibold" : "max-w-[85%] rounded-3xl rounded-tl-md bg-muted px-4 py-2 text-sm"}>
                {m.texto}
              </p>
            ))}
            {escribiendo ? <p className="max-w-[60%] rounded-3xl rounded-tl-md bg-muted px-4 py-2 text-sm text-muted-foreground">Petty-Bott está escribiendo…</p> : null}
            <div ref={finRef} />
          </div>
          <form onSubmit={enviar} className="flex gap-2 border-t border-border p-3">
            <label htmlFor="petty-entrada" className="sr-only">
              Escribe tu pregunta
            </label>
            <input
              id="petty-entrada"
              ref={entradaRef}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={500}
              placeholder="Escribe tu pregunta…"
              className="min-w-0 flex-1 rounded-full border-2 border-border bg-card px-4 py-2 text-sm font-semibold focus-visible:border-primary-strong focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40"
            />
            <Button type="submit" size="icon" aria-label="Enviar pregunta" disabled={escribiendo || !texto.trim()}>
              <Send />
            </Button>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        aria-expanded={abierto}
        aria-label={abierto ? "Cerrar Petty-Bott" : "Abrir Petty-Bott, asistente de cuidado"}
        className="fixed bottom-24 right-4 z-50 flex items-center gap-2 rounded-full bg-foreground px-4 py-3 text-sm font-extrabold text-background shadow-lift transition-transform hover:scale-105 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring lg:bottom-6"
      >
        <PawPrint className="size-5" />
        <span className="hidden sm:inline">Petty-Bott</span>
      </button>
    </>
  );
}
