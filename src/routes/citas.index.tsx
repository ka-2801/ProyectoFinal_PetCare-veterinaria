import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, CalendarDays, CalendarPlus, Check, Eye, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { claseCampo, claseDialogo } from "@/components/Campo";
import { Confirmar } from "@/components/Confirmar";
import { CargandoLista, Encabezado, EstadoVacio } from "@/components/EstadoVacio";
import { EstadoBadge } from "@/components/EstadoBadge";
import { Foto } from "@/components/Foto";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePetCare } from "@/store/petcare-store";
import { agruparCitas, citaActiva, formatearFecha, formatearFechaLarga, formatearHora, formatearPrecio } from "@/store/selectors";
import type { Cita, EstadoCita } from "@/store/types";

export const Route = createFileRoute("/citas/")({
  validateSearch: (search: Record<string, unknown>): { mascota?: string } => (typeof search["mascota"] === "string" ? { mascota: search["mascota"] } : {}),
  head: () => ({
    meta: [
      { title: "Mis citas · PetCare" },
      { name: "description", content: "Consulta, cancela y administra las citas veterinarias de tus mascotas." },
      { property: "og:title", content: "Mis citas · PetCare" },
      { property: "og:description", content: "Consulta, cancela y administra las citas veterinarias de tus mascotas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MisCitas,
});

const ESTADOS: EstadoCita[] = ["Pendiente", "Confirmada", "Completada", "Cancelada"];

function MisCitas() {
  const { mascota: mascotaFiltro } = Route.useSearch();
  const { citas, mascotas, servicios, listo, actualizarCita } = usePetCare();
  const [estado, setEstado] = useState<"" | EstadoCita>("");
  const [fecha, setFecha] = useState("");
  const [detalleId, setDetalleId] = useState<string | null>(null);
  const [porCancelarId, setPorCancelarId] = useState<string | null>(null);

  if (!listo) return <CargandoLista />;

  const mascotaDeFiltro = mascotas.find((m) => m.id === mascotaFiltro);
  const filtradas = citas.filter((c) => (!mascotaDeFiltro || c.mascotaId === mascotaDeFiltro.id) && (!estado || c.estado === estado) && (!fecha || c.fecha === fecha));
  const { proximas, anteriores, canceladas } = agruparCitas(filtradas);
  const detalle = citas.find((c) => c.id === detalleId) ?? null;

  const mascotaDe = (c: Cita) => mascotas.find((m) => m.id === c.mascotaId);
  const servicioDe = (c: Cita) => servicios.find((s) => s.id === c.servicioId);

  async function completar(c: Cita) {
    try {
      await actualizarCita(c.id, { estado: "Completada" });
      toast.success("La cita se marcó como completada.");
      setDetalleId(null);
    } catch (error) {
      toast.error("No se pudo actualizar la cita.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    }
  }

  async function cancelar() {
    if (!porCancelarId) return;
    try {
      await actualizarCita(porCancelarId, { estado: "Cancelada" });
      toast.success("La cita se canceló.");
      setPorCancelarId(null);
      setDetalleId(null);
    } catch (error) {
      toast.error("No se pudo cancelar la cita.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    }
  }

  function Lista({ lista, vacio }: { lista: Cita[]; vacio: string }) {
    if (lista.length === 0) {
      return (
        <EstadoVacio titulo="Nada por aquí" texto={vacio}>
          <Button asChild>
            <Link to="/citas/nueva">
              <CalendarPlus /> Agendar nueva cita
            </Link>
          </Button>
        </EstadoVacio>
      );
    }
    return (
      <ul className="space-y-3">
        {lista.map((c) => {
          const m = mascotaDe(c);
          return (
            <li key={c.id} className="flex flex-col gap-4 rounded-[2rem] bg-card p-4 shadow-soft sm:flex-row sm:items-center">
              <Foto src={m?.foto ?? ""} alt={m ? `Foto de ${m.nombre}` : ""} className="size-20 rounded-3xl" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-lg font-extrabold">{m?.nombre ?? "Mascota"}</p>
                  <EstadoBadge estado={c.estado} />
                </div>
                <p className="font-bold">{servicioDe(c)?.nombre ?? "Servicio"}</p>
                <p className="text-sm text-muted-foreground">
                  {formatearFecha(c.fecha)} · {formatearHora(c.hora)}
                </p>
                {c.motivo ? <p className="mt-1 truncate text-sm">Motivo: {c.motivo}</p> : null}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setDetalleId(c.id)}>
                  <Eye /> Ver detalles
                </Button>
                {citaActiva(c) ? (
                  <Button size="sm" variant="outline" className="text-destructive" onClick={() => setPorCancelarId(c.id)}>
                    <X /> Cancelar cita
                  </Button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="space-y-6">
      <Encabezado sobre={<><CalendarDays className="size-4" /> Tu agenda</>} titulo="Mis citas" texto="Consulta y administra las citas veterinarias de tus mascotas.">
        <Button asChild>
          <Link to="/citas/nueva">
            <CalendarPlus /> Agendar nueva cita
          </Link>
        </Button>
      </Encabezado>

      {mascotaDeFiltro ? (
        <p className="flex flex-wrap items-center gap-3 rounded-full bg-secondary/60 px-4 py-2 text-sm font-bold">
          Mostrando solo las citas de {mascotaDeFiltro.nombre}
          <Link to="/citas" className="underline">
            Ver todas
          </Link>
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-xl">
        <div>
          <label htmlFor="f-estado" className="mb-1 block text-sm font-extrabold">
            Estado
          </label>
          <select id="f-estado" className={claseCampo} value={estado} onChange={(e) => setEstado(e.target.value as "" | EstadoCita)}>
            <option value="">Todos</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-fecha" className="mb-1 block text-sm font-extrabold">
            Fecha
          </label>
          <div className="flex gap-2">
            <input id="f-fecha" type="date" className={claseCampo} value={fecha} onChange={(e) => setFecha(e.target.value)} />
            {fecha || estado ? (
              <Button
                variant="outline"
                onClick={() => {
                  setFecha("");
                  setEstado("");
                }}
              >
                Limpiar
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <Tabs defaultValue="proximas">
        <TabsList className="grid h-auto w-full grid-cols-3 gap-1 rounded-3xl bg-muted p-1">
          <TabsTrigger value="proximas" className="rounded-full">Próximas ({proximas.length})</TabsTrigger>
          <TabsTrigger value="anteriores" className="rounded-full">Anteriores ({anteriores.length})</TabsTrigger>
          <TabsTrigger value="canceladas" className="rounded-full">Canceladas ({canceladas.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="proximas" className="mt-4">
          <Lista lista={proximas} vacio="No tienes citas próximas con estos filtros." />
        </TabsContent>
        <TabsContent value="anteriores" className="mt-4">
          <Lista lista={anteriores} vacio="Las citas aparecen aquí cuando las marcas como completadas." />
        </TabsContent>
        <TabsContent value="canceladas" className="mt-4">
          <Lista lista={canceladas} vacio="No hay citas canceladas." />
        </TabsContent>
      </Tabs>

      <Dialog open={detalle !== null} onOpenChange={(a) => !a && setDetalleId(null)}>
        <DialogContent className={claseDialogo}>
          {detalle ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">Detalle de la cita</DialogTitle>
                <DialogDescription>
                  <EstadoBadge estado={detalle.estado} />
                </DialogDescription>
              </DialogHeader>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="font-extrabold text-muted-foreground">Mascota</dt>
                  <dd className="font-bold">{mascotaDe(detalle)?.nombre ?? "—"}</dd>
                </div>
                <div>
                  <dt className="font-extrabold text-muted-foreground">Servicio</dt>
                  <dd className="font-bold">
                    {servicioDe(detalle)?.nombre ?? "—"}
                    {servicioDe(detalle) ? ` · ${formatearPrecio(servicioDe(detalle)!)} MXN` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="font-extrabold text-muted-foreground">Fecha y hora</dt>
                  <dd className="font-bold">
                    {formatearFechaLarga(detalle.fecha)} · {formatearHora(detalle.hora)}
                  </dd>
                </div>
                <div>
                  <dt className="font-extrabold text-muted-foreground">Motivo</dt>
                  <dd className="font-bold">{detalle.motivo || "Sin motivo indicado"}</dd>
                </div>
              </dl>
              {citaActiva(detalle) ? (
                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <Button variant="outline" className="text-destructive" onClick={() => setPorCancelarId(detalle.id)}>
                    <X /> Cancelar cita
                  </Button>
                  <Button onClick={() => completar(detalle)}>
                    <Check /> Marcar como completada
                  </Button>
                </div>
              ) : null}
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <Confirmar
        abierto={porCancelarId !== null}
        onCerrar={() => setPorCancelarId(null)}
        titulo="¿Cancelar esta cita?"
        descripcion="La cita quedará en la pestaña Canceladas y su horario volverá a estar libre."
        confirmar="Sí, cancelar cita"
        volver="No, mantener"
        onConfirmar={cancelar}
      />
    </div>
  );
}
