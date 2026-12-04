import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarPlus, Check, PawPrint } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CargandoLista, EstadoVacio } from "@/components/EstadoVacio";
import { usePetCare } from "@/store/petcare-store";
import { formatearPrecio } from "@/store/selectors";
import type { Servicio } from "@/store/types";

export const Route = createFileRoute("/servicios")({
  head: () => ({
    meta: [
      { title: "Servicios · PetCare" },
      { name: "description", content: "Consulta general, vacunación, desparasitación, baño y estética, revisión médica y corte de uñas, con precios en MXN." },
      { property: "og:title", content: "Servicios · PetCare" },
      { property: "og:description", content: "Consulta general, vacunación, desparasitación, baño y estética, revisión médica y corte de uñas, con precios en MXN." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Servicios,
});

function Servicios() {
  const { servicios, listo } = usePetCare();
  const [detalle, setDetalle] = useState<Servicio | null>(null);

  if (!listo) return <CargandoLista columnas />;

  return (
    <div>
      <header className="max-w-2xl">
        <p className="flex items-center gap-2 text-sm font-extrabold text-muted-foreground">
          <PawPrint className="size-4" /> Cuidamos a quien más quieres
        </p>
        <h1 className="mt-1 text-3xl sm:text-4xl">Servicios</h1>
        <p className="mt-2 text-muted-foreground">Elige lo que tu mascota necesita y agenda en un par de pasos.</p>
      </header>

      {servicios.length === 0 ? (
        <div className="mt-6">
          <EstadoVacio titulo="No hay servicios disponibles" texto="El catálogo se carga desde Supabase. Ejecuta la migración del proyecto para agregar los servicios iniciales." />
        </div>
      ) : null}

      {servicios.length > 0 ? <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {servicios.map((s, i) => (
          <li key={s.id} className="flex flex-col overflow-hidden rounded-[2rem] bg-card shadow-soft transition-shadow hover:shadow-lift">
            <img
              src={s.imagen}
              alt={`Ilustración de ${s.nombre}`}
              width={960}
              height={720}
              {...(i < 3 ? {} : { loading: "lazy" as const })}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 text-xl">{s.nombre}</h2>
                <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-sm font-extrabold">{formatearPrecio(s)}</span>
              </div>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{s.descripcion}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => setDetalle(s)} aria-label={`Ver detalles de ${s.nombre}`}>
                  Ver detalles
                </Button>
                <Button asChild>
                  <Link to="/citas/nueva" search={{ servicio: s.id }} aria-label={`Agendar servicio: ${s.nombre}`}>
                    Agendar servicio
                  </Link>
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul> : null}

      <Dialog open={detalle !== null} onOpenChange={(abierto) => !abierto && setDetalle(null)}>
        {detalle ? (
          <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-[2rem] border-0 bg-card p-0 sm:rounded-[2rem]">
            <img src={detalle.imagen} alt="" width={960} height={720} className="aspect-[16/9] w-full rounded-t-[2rem] object-cover" />
            <div className="p-6">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">{detalle.nombre}</DialogTitle>
                <DialogDescription className="text-base text-muted-foreground">{detalle.descripcionLarga}</DialogDescription>
              </DialogHeader>
              <p className="mt-4 text-sm font-extrabold">Incluye</p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {detalle.incluye.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sky">
                      <Check className="size-3" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <p className="font-display text-2xl font-semibold">
                  {formatearPrecio(detalle)} <span className="text-sm font-bold text-muted-foreground">MXN</span>
                </p>
                <Button asChild>
                  <Link to="/citas/nueva" search={{ servicio: detalle.id }}>
                    <CalendarPlus /> Agendar servicio
                  </Link>
                </Button>
              </div>
            </div>
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}
