import { createFileRoute } from "@tanstack/react-router";

import { PaginaEnConstruccion } from "@/components/PaginaEnConstruccion";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Mi perfil · PetCare" },
      { name: "description", content: "Tus datos de contacto y preferencias en PetCare." },
      { property: "og:title", content: "Mi perfil · PetCare" },
      { property: "og:description", content: "Tus datos de contacto y preferencias en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <PaginaEnConstruccion titulo="Mi perfil" />,
});
