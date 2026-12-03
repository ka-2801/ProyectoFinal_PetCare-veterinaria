import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, Info, Pencil, Plus, ShieldCheck, ShieldAlert, Syringe, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Confirmar } from "@/components/Confirmar";
import { CargandoLista, Encabezado, EstadoVacio } from "@/components/EstadoVacio";
import { EstadoBadge } from "@/components/EstadoBadge";
import { Foto } from "@/components/Foto";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { VacunaFormulario } from "@/components/vacunas/VacunaFormulario";
import { useHoy } from "@/hooks/use-hoy";
import { cn } from "@/lib/utils";
import { usePetCare } from "@/store/petcare-store";
import { aISO, estadoVacunacion, formatearFecha, formatearFechaLarga } from "@/store/selectors";
import type { Vacuna } from "@/store/types";

export const Route = createFileRoute("/vacunas")({
  validateSearch: (search: Record<string, unknown>): { mascota?: string } => (typeof search["mascota"] === "string" ? { mascota: search["mascota"] } : {}),
  head: () => ({
    meta: [
      { title: "Vacunas · PetCare" },
      { name: "description", content: "Registra y consulta las vacunas de cada una de tus mascotas." },
      { property: "og:title", content: "Vacunas · PetCare" },
      { property: "og:description", content: "Registra y consulta las vacunas de cada una de tus mascotas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Vacunas,
});

function Vacunas() {
  const { mascota: mascotaDeEnlace } = Route.useSearch();
  const { mascotas, vacunas, listo, eliminarVacuna } = usePetCare();
  const hoy = useHoy();
  const [seleccionId, setSeleccionId] = useState(mascotaDeEnlace ?? "");
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [editando, setEditando] = useState<Vacuna | null>(null);
  const [porEliminar, setPorEliminar] = useState<Vacuna | null>(null);

  if (!listo) return <CargandoLista />;

  if (mascotas.length === 0) {
    return (
      <div className="space-y-6">
        <Encabezado titulo="Vacunas" texto="Lleva el registro de las vacunas de tus mascotas." />
        <EstadoVacio titulo="Aún no hay mascotas" texto="Registra una mascota para llevar el control de sus vacunas." />
      </div>
    );
  }

  // Si el id guardado ya no existe, se usa la primera mascota.
  const mascota = mascotas.find((m) => m.id === seleccionId) ?? mascotas[0]!;
  const delaMascota = vacunas
    .filter((v) => v.mascotaId === mascota.id)
    .sort((a, b) => (b.fechaAplicacion ?? b.proximaFecha ?? "").localeCompare(a.fechaAplicacion ?? a.proximaFecha ?? ""));
  const resumen = estadoVacunacion(delaMascota, hoy ? aISO(hoy) : "");

  function abrirNueva() {
    setEditando(null);
    setFormularioAbierto(true);
  }

  function abrirEdicion(v: Vacuna) {
    setEditando(v);
    setFormularioAbierto(true);
  }

  async function confirmarEliminar() {
    if (!porEliminar) return;
    try {
      await eliminarVacuna(porEliminar.id);
      toast.success(`La vacuna ${porEliminar.nombre} se eliminó del registro.`);
      setPorEliminar(null);
    } catch (error) {
      toast.error("No se pudo eliminar la vacuna.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    }
  }

  const alDia = resumen.estado === "Al día";

  return (
    <div className="space-y-6">
      <Encabezado sobre={<><Syringe className="size-4" /> Salud</>} titulo="Vacunas" texto="Lleva el registro de las vacunas de cada mascota.">
        <Button onClick={abrirNueva}>
          <Plus /> Registrar vacuna
        </Button>
      </Encabezado>

      <div role="group" aria-label="Mascota" className="flex flex-wrap gap-2">
        {mascotas.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={m.id === mascota.id}
            onClick={() => setSeleccionId(m.id)}
            className={cn("flex items-center gap-2 rounded-full border-2 py-1.5 pl-1.5 pr-4 text-sm font-extrabold transition-colors", m.id === mascota.id ? "border-primary-strong bg-primary" : "border-border bg-card hover:bg-muted")}
          >
            <Foto src={m.foto} alt="" className="size-8 rounded-full" />
            {m.nombre}
          </button>
        ))}
      </div>

      <section className={cn("flex flex-wrap items-center gap-4 rounded-[2rem] p-5 shadow-soft", alDia ? "bg-secondary" : "bg-accent")}>
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-card">{alDia ? <ShieldCheck className="size-7" /> : <ShieldAlert className="size-7" />}</span>
        <div className="min-w-0">
          <p className="text-sm font-extrabold">Estado de vacunación de {mascota.nombre}</p>
          <p className="font-display text-2xl font-semibold">{resumen.estado}</p>
          {resumen.proximaFecha ? (
            <p className="flex items-center gap-1.5 text-sm font-bold">
              <CalendarClock className="size-4" /> Próxima fecha: {formatearFechaLarga(resumen.proximaFecha)}
            </p>
          ) : null}
        </div>
      </section>

      {delaMascota.length === 0 ? (
        <EstadoVacio titulo="Sin vacunas registradas" texto={`Aún no registras vacunas de ${mascota.nombre}.`}>
          <Button onClick={abrirNueva}>
            <Plus /> Registrar vacuna
          </Button>
        </EstadoVacio>
      ) : (
        <>
          {/* Tabla en pantallas medianas y grandes */}
          <div className="hidden overflow-hidden rounded-[2rem] bg-card shadow-soft md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vacuna</TableHead>
                  <TableHead>Fecha de aplicación</TableHead>
                  <TableHead>Próxima fecha</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {delaMascota.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="font-extrabold">{v.nombre}</TableCell>
                    <TableCell>{v.fechaAplicacion ? formatearFecha(v.fechaAplicacion) : "—"}</TableCell>
                    <TableCell>{v.proximaFecha ? formatearFecha(v.proximaFecha) : "—"}</TableCell>
                    <TableCell>
                      <EstadoBadge estado={v.estado} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button size="icon" variant="outline" className="size-9" aria-label={`Editar ${v.nombre}`} onClick={() => abrirEdicion(v)}>
                          <Pencil />
                        </Button>
                        <Button size="icon" variant="outline" className="size-9 text-destructive" aria-label={`Eliminar ${v.nombre}`} onClick={() => setPorEliminar(v)}>
                          <Trash2 />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Tarjetas en móvil */}
          <ul className="space-y-3 md:hidden">
            {delaMascota.map((v) => (
              <li key={v.id} className="rounded-3xl bg-card p-4 shadow-soft">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-lg font-extrabold">{v.nombre}</p>
                  <EstadoBadge estado={v.estado} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">Aplicada: {v.fechaAplicacion ? formatearFecha(v.fechaAplicacion) : "—"}</p>
                <p className="text-sm text-muted-foreground">Próxima: {v.proximaFecha ? formatearFecha(v.proximaFecha) : "—"}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => abrirEdicion(v)}>
                    <Pencil /> Editar
                  </Button>
                  <Button size="sm" variant="outline" className="text-destructive" onClick={() => setPorEliminar(v)}>
                    <Trash2 /> Eliminar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="flex items-start gap-2 rounded-3xl bg-sky p-4 text-sm font-bold text-sky-foreground">
        <Info className="mt-0.5 size-4 shrink-0" />
        Las fechas deben seguir las indicaciones de tu veterinario; PetCare solo registra, no prescribe calendarios.
      </p>

      <VacunaFormulario abierto={formularioAbierto} onCerrar={() => setFormularioAbierto(false)} vacuna={editando ?? undefined} mascotaInicial={mascota.id} />

      <Confirmar
        abierto={porEliminar !== null}
        onCerrar={() => setPorEliminar(null)}
        titulo={`¿Eliminar la vacuna ${porEliminar?.nombre ?? ""}?`}
        descripcion="Se quitará este registro del historial de vacunas. Esta acción no se puede deshacer."
        confirmar="Sí, eliminar"
        onConfirmar={confirmarEliminar}
      />
    </div>
  );
}
