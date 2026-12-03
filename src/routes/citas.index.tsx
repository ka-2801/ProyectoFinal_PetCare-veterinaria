import { createFileRoute } from "@tanstack/react-router";

import { PaginaEnConstruccion } from "@/components/PaginaEnConstruccion";

export const Route = createFileRoute("/citas/")({
  validateSearch: (search: Record<string, unknown>): { mascota?: string } => (typeof search["mascota"] === "string" ? { mascota: search["mascota"] } : {}),
  head: () => ({
    meta: [
      { title: "Mis citas · PetCare" },
      { name: "description", content: "Revisa tus citas veterinarias pendientes, confirmadas y pasadas." },
      { property: "og:title", content: "Mis citas · PetCare" },
      { property: "og:description", content: "Revisa tus citas veterinarias pendientes, confirmadas y pasadas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <PaginaEnConstruccion titulo="Mis citas" />,
});
