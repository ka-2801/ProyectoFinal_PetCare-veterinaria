import { createFileRoute } from "@tanstack/react-router";

import { PaginaEnConstruccion } from "@/components/PaginaEnConstruccion";

export const Route = createFileRoute("/mascotas/")({
  head: () => ({
    meta: [
      { title: "Mis mascotas · PetCare" },
      { name: "description", content: "Consulta y administra a tus mascotas registradas en PetCare." },
      { property: "og:title", content: "Mis mascotas · PetCare" },
      { property: "og:description", content: "Consulta y administra a tus mascotas registradas en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <PaginaEnConstruccion titulo="Mis mascotas" />,
});
