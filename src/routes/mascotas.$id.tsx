import { createFileRoute } from "@tanstack/react-router";

import { PaginaEnConstruccion } from "@/components/PaginaEnConstruccion";
import { usePetCare } from "@/store/petcare-store";

export const Route = createFileRoute("/mascotas/$id")({
  head: () => ({
    meta: [
      { title: "Ficha de mascota · PetCare" },
      { name: "description", content: "Datos, citas y vacunas de tu mascota en PetCare." },
      { property: "og:title", content: "Ficha de mascota · PetCare" },
      { property: "og:description", content: "Datos, citas y vacunas de tu mascota en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FichaMascota,
});

function FichaMascota() {
  const { id } = Route.useParams();
  const { mascotas } = usePetCare();
  const mascota = mascotas.find((m) => m.id === id);

  return (
    <PaginaEnConstruccion titulo={mascota ? `Ficha de ${mascota.nombre}` : "Ficha de mascota"}>
      {mascota ? (
        <img src={mascota.foto} alt={mascota.nombre} width={112} height={112} className="mx-auto size-28 rounded-full object-cover shadow-soft" />
      ) : null}
    </PaginaEnConstruccion>
  );
}
