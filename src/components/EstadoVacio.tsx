import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";

/** Ilustración de un gatito dormido, con los colores de la paleta. */
function Ilustracion() {
  return (
    <svg viewBox="0 0 160 120" className="mx-auto h-28 w-auto" aria-hidden>
      <ellipse cx="80" cy="104" rx="62" ry="10" className="fill-secondary/60" />
      <circle cx="126" cy="26" r="12" className="fill-accent" />
      <path d="M34 92c0-26 20-44 46-44s46 18 46 44z" className="fill-primary" />
      <path d="M118 88c14 2 22-6 20-16" className="fill-none stroke-primary" strokeWidth="8" strokeLinecap="round" />
      <circle cx="62" cy="66" r="24" className="fill-card stroke-primary" strokeWidth="4" />
      <path d="M42 54l-2-20 16 10zM82 54l4-20-17 9z" className="fill-primary" />
      <path d="M52 66q4 4 8 0M66 66q4 4 8 0" className="fill-none stroke-foreground" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M60 74l3 3 3-3z" className="fill-rose stroke-foreground" strokeWidth="1.5" strokeLinejoin="round" />
      <text x="96" y="36" className="fill-foreground font-display" fontSize="14" fontWeight="600">z</text>
      <text x="106" y="24" className="fill-foreground font-display" fontSize="10" fontWeight="600">z</text>
    </svg>
  );
}

export function EstadoVacio({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <div className="rounded-[2rem] bg-card px-6 py-10 text-center shadow-soft">
      <Ilustracion />
      <p className="mt-4 font-display text-xl font-semibold">{titulo}</p>
      <p className="mx-auto mt-1 max-w-sm text-muted-foreground">{texto}</p>
      {children ? <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </div>
  );
}

/** Marcadores de carga mientras se leen los datos guardados en el navegador. */
export function CargandoLista({ columnas = false }: { columnas?: boolean }) {
  return (
    <div className={columnas ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3" : "space-y-3"} role="status" aria-label="Cargando">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className={columnas ? "h-72 rounded-[2rem] bg-muted" : "h-28 rounded-[2rem] bg-muted"} />
      ))}
    </div>
  );
}

/** Encabezado común de página. */
export function Encabezado({ sobre, titulo, texto, children }: { sobre?: ReactNode; titulo: string; texto?: string; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-2xl">
        {sobre ? <p className="flex items-center gap-2 text-sm font-extrabold text-muted-foreground">{sobre}</p> : null}
        <h1 className="mt-1 text-3xl sm:text-4xl">{titulo}</h1>
        {texto ? <p className="mt-2 text-muted-foreground">{texto}</p> : null}
      </div>
      {children ? <div className="flex shrink-0 flex-wrap gap-2">{children}</div> : null}
    </header>
  );
}
