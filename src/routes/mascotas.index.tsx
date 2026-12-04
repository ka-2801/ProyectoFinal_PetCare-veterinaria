import { createFileRoute, Link } from "@tanstack/react-router";
import { Cake, Eye, PawPrint, Pencil, Plus, Scale, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { claseCampo } from "@/components/Campo";
import { Confirmar } from "@/components/Confirmar";
import { CargandoLista, Encabezado, EstadoVacio } from "@/components/EstadoVacio";
import { Foto } from "@/components/Foto";
import { MascotaFormulario } from "@/components/mascotas/MascotaFormulario";
import { Button } from "@/components/ui/button";
import { useHoy } from "@/hooks/use-hoy";
import { normalizar } from "@/lib/busqueda";
import { usePetCare } from "@/store/petcare-store";
import { edadTexto } from "@/store/selectors";
import type { Mascota } from "@/store/types";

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
  component: MisMascotas,
});

function MisMascotas() {
  const { mascotas, listo, eliminarMascota } = usePetCare();
  const hoy = useHoy();
  const [busqueda, setBusqueda] = useState("");
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [editando, setEditando] = useState<Mascota | null>(null);
  const [porEliminar, setPorEliminar] = useState<Mascota | null>(null);

  const q = normalizar(busqueda.trim());
  const visibles = mascotas.filter((m) => normalizar(m.nombre).includes(q));

  function abrirNueva() {
    setEditando(null);
    setFormularioAbierto(true);
  }

  function abrirEdicion(m: Mascota) {
    setEditando(m);
    setFormularioAbierto(true);
  }

  async function confirmarEliminar() {
    if (!porEliminar) return;
    try {
      await eliminarMascota(porEliminar.id);
      toast.success(`${porEliminar.nombre} se eliminó de tus mascotas.`);
      setPorEliminar(null);
    } catch (error) {
      toast.error("No se pudo eliminar la mascota.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <Encabezado sobre={<><PawPrint className="size-4" /> Tu manada</>} titulo="Mis mascotas" texto="Aquí puedes ver y administrar a todas tus mascotas.">
        <Button onClick={abrirNueva}>
          <Plus /> Agregar mascota
        </Button>
      </Encabezado>

      {!listo ? (
        <CargandoLista columnas />
      ) : mascotas.length === 0 ? (
        <EstadoVacio titulo="Aún no tienes mascotas" texto="Registra a tu primer peludo para agendarle citas y llevar el control de sus vacunas.">
          <Button onClick={abrirNueva}>
            <Plus /> Agregar mascota
          </Button>
        </EstadoVacio>
      ) : (
        <>
          <div className="relative max-w-md">
            <label htmlFor="buscar-mascota" className="sr-only">
              Buscar mascota por nombre
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="buscar-mascota"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre…"
              className={`${claseCampo} pl-11`}
            />
          </div>

          {visibles.length === 0 ? (
            <EstadoVacio titulo="Sin resultados" texto={`No encontramos mascotas con "${busqueda.trim()}".`}>
              <Button variant="outline" onClick={() => setBusqueda("")}>
                Limpiar búsqueda
              </Button>
            </EstadoVacio>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visibles.map((m) => (
                <li key={m.id} className="flex flex-col overflow-hidden rounded-[2rem] bg-card shadow-soft">
                  <Foto src={m.foto} alt={`Foto de ${m.nombre}`} className="h-48 w-full" />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="truncate text-2xl">{m.nombre}</h2>
                      <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-extrabold">{m.especie}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-muted-foreground">{m.raza}</p>
                    <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-bold">
                      <div className="flex items-center gap-1.5">
                        <dt className="sr-only">Edad</dt>
                        <Cake className="size-4" />
                        <dd>{hoy ? edadTexto(m.fechaNacimiento, hoy) : "—"}</dd>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <dt className="sr-only">Peso</dt>
                        <Scale className="size-4" />
                        <dd>{m.peso} kg</dd>
                      </div>
                    </dl>
                    <div className="mt-auto flex flex-wrap gap-2 pt-5">
                      <Button asChild size="sm">
                        <Link to="/mascotas/$id" params={{ id: m.id }}>
                          <Eye /> Ver detalles
                        </Link>
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => abrirEdicion(m)}>
                        <Pencil /> Editar
                      </Button>
                      <Button size="sm" variant="outline" className="text-destructive" aria-label={`Eliminar a ${m.nombre}`} onClick={() => setPorEliminar(m)}>
                        <Trash2 /> Eliminar
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <MascotaFormulario abierto={formularioAbierto} onCerrar={() => setFormularioAbierto(false)} mascota={editando ?? undefined} />

      <Confirmar
        abierto={porEliminar !== null}
        onCerrar={() => setPorEliminar(null)}
        titulo={`¿Eliminar a ${porEliminar?.nombre ?? "tu mascota"}?`}
        descripcion="También se borrarán sus citas y sus vacunas registradas. Esta acción no se puede deshacer."
        confirmar="Sí, eliminar"
        onConfirmar={confirmarEliminar}
      />
    </div>
  );
}
