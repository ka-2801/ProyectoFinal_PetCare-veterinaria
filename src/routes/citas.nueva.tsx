import { createFileRoute } from "@tanstack/react-router";

import { PaginaEnConstruccion } from "@/components/PaginaEnConstruccion";
import { formatearPrecio } from "@/store/selectors";
import { usePetCare } from "@/store/petcare-store";

export const Route = createFileRoute("/citas/nueva")({
  validateSearch: (search: Record<string, unknown>): { servicio?: string; mascota?: string } => {
    const resultado: { servicio?: string; mascota?: string } = {};
    if (typeof search["servicio"] === "string") resultado.servicio = search["servicio"];
    if (typeof search["mascota"] === "string") resultado.mascota = search["mascota"];
    return resultado;
  },
  head: () => ({
    meta: [
      { title: "Agendar cita · PetCare" },
      { name: "description", content: "Agenda una cita veterinaria para tu mascota en PetCare." },
      { property: "og:title", content: "Agendar cita · PetCare" },
      { property: "og:description", content: "Agenda una cita veterinaria para tu mascota en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NuevaCita,
});

function NuevaCita() {
  const { servicio: servicioId } = Route.useSearch();
  const { servicios } = usePetCare();
  const servicio = servicios.find((s) => s.id === servicioId);

  return (
    <PaginaEnConstruccion titulo="Agendar cita">
      {servicio ? (
        <p className="inline-flex flex-wrap items-center justify-center gap-x-2 rounded-full bg-accent px-4 py-2 text-sm font-bold">
          Servicio elegido: {servicio.nombre} · {formatearPrecio(servicio)} MXN
        </p>
      ) : null}
    </PaginaEnConstruccion>
  );
}

