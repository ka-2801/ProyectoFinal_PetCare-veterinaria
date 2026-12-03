import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Estilo común de inputs, selects y textareas. */
export const claseCampo =
  "w-full rounded-2xl border-2 border-border bg-card px-4 py-2.5 text-base font-semibold text-foreground placeholder:font-normal placeholder:text-muted-foreground focus-visible:border-primary-strong focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40 aria-invalid:border-destructive sm:text-sm";

/** Estilo común de las ventanas (formularios y detalles). */
export const claseDialogo = "max-h-[90vh] w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-[2rem] border-0 bg-card p-6 sm:rounded-[2rem]";

export function Campo({
  id,
  etiqueta,
  opcional,
  error,
  ayuda,
  className,
  children,
}: {
  id: string;
  etiqueta: string;
  opcional?: boolean;
  error?: string | undefined;
  ayuda?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-extrabold">
        {etiqueta} {opcional ? <span className="font-semibold text-muted-foreground">(opcional)</span> : null}
      </label>
      {children}
      {ayuda && !error ? <p className="mt-1 text-xs text-muted-foreground">{ayuda}</p> : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-bold text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Atributos de accesibilidad para un control con posible error. */
export const conError = (id: string, error: string | undefined) =>
  error ? ({ "aria-invalid": true, "aria-describedby": `${id}-error` } as const) : {};
