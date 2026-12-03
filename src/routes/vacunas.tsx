import { createFileRoute } from "@tanstack/react-router";

import { PaginaEnConstruccion } from "@/components/PaginaEnConstruccion";

export const Route = createFileRoute("/vacunas")({
  validateSearch: (search: Record<string, unknown>): { mascota?: string } => (typeof search["mascota"] === "string" ? { mascota: search["mascota"] } : {}),
  head: () => ({
    meta: [
      { title: "Vacunas · PetCare" },
      { name: "description", content: "Lleva el control de las vacunas aplicadas y pendientes de tus mascotas." },
      { property: "og:title", content: "Vacunas · PetCare" },
      { property: "og:description", content: "Lleva el control de las vacunas aplicadas y pendientes de tus mascotas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <PaginaEnConstruccion titulo="Vacunas" />,
});
