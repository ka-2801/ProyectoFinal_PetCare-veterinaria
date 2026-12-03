import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Cake, CalendarPlus, Camera, CalendarDays, HeartPulse, NotebookPen, Pencil, PawPrint, Scale, Syringe, Info } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CargandoLista, EstadoVacio } from "@/components/EstadoVacio";
import { claseDialogo } from "@/components/Campo";
import { EstadoBadge } from "@/components/EstadoBadge";
import { Foto } from "@/components/Foto";
import { MascotaFormulario } from "@/components/mascotas/MascotaFormulario";
import { SelectorFoto } from "@/components/SelectorFoto";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useHoy } from "@/hooks/use-hoy";
import { usePetCare } from "@/store/petcare-store";
import { aISO, edadTexto, estadoVacunacion, formatearFecha, formatearFechaLarga, formatearHora, historialMedico, proximasCitas } from "@/store/selectors";

export const Route = createFileRoute("/mascotas/$id")({
  head: () => ({
    meta: [
      { title: "Perfil de mascota · PetCare" },
      { name: "description", content: "Datos, citas y vacunas de tu mascota en PetCare." },
      { property: "og:title", content: "Perfil de mascota · PetCare" },
      { property: "og:description", content: "Datos, citas y vacunas de tu mascota en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PerfilMascota,
});

function PerfilMascota() {
  const { id } = Route.useParams();
  const { mascotas, citas, vacunas, servicios, listo, actualizarMascota } = usePetCare();
  const hoy = useHoy();
  const [editando, setEditando] = useState(false);
  const [cambiandoFoto, setCambiandoFoto] = useState(false);
  const [fotoNueva, setFotoNueva] = useState("");

  if (!listo) return <CargandoLista />;

  const mascota = mascotas.find((m) => m.id === id);
  if (!mascota) {
    return (
      <EstadoVacio titulo="No encontramos a esa mascota" texto="Puede que se haya eliminado. Revisa tu lista de mascotas.">
        <Button asChild>
          <Link to="/mascotas">Ver mis mascotas</Link>
        </Button>
      </EstadoVacio>
    );
  }

  // Todo se filtra por mascotaId: nunca se mezclan registros de otra mascota.
  const citasMascota = citas.filter((c) => c.mascotaId === mascota.id);
  const vacunasMascota = vacunas.filter((v) => v.mascotaId === mascota.id);
  const hoyISO = hoy ? aISO(hoy) : "";
  const siguiente = hoy ? proximasCitas(citasMascota, hoyISO)[0] : undefined;
  const salud = estadoVacunacion(vacunasMascota, hoyISO);
  const historial = historialMedico(citas, vacunas, mascota.id);
  const nombreServicio = (servicioId: string) => servicios.find((s) => s.id === servicioId)?.nombre ?? "Servicio";

  const textoSalud =
    salud.estado === "Al día"
      ? "Vacunas registradas al día"
      : salud.estado === "Pendiente"
        ? `${salud.pendientes} ${salud.pendientes === 1 ? "vacuna por aplicar" : "vacunas por aplicar"}`
        : "Aún no hay vacunas registradas";

  async function guardarFoto() {
    if (!mascota) return;
    try {
      await actualizarMascota(mascota.id, { foto: fotoNueva });
      toast.success(`La foto de ${mascota.nombre} se actualizó.`);
      setCambiandoFoto(false);
    } catch (error) {
      toast.error("No se pudo actualizar la foto.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <Button asChild variant="outline" size="sm">
        <Link to="/mascotas">
          <ArrowLeft /> Regresar
        </Link>
      </Button>

      <section className="grid gap-6 rounded-[2rem] bg-card p-5 shadow-soft sm:p-8 md:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="relative mx-auto w-full max-w-[14rem]">
          <Foto src={mascota.foto} alt={`Foto de ${mascota.nombre}`} className="aspect-square w-full rounded-[2rem]" />
          <Button
            size="sm"
            variant="secondary"
            className="absolute bottom-2 left-1/2 -translate-x-1/2"
            onClick={() => {
              setFotoNueva(mascota.foto);
              setCambiandoFoto(true);
            }}
          >
            <Camera /> Cambiar foto
          </Button>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-4xl">{mascota.nombre}</h1>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-extrabold">{mascota.especie}</span>
          </div>
          <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm font-bold sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <PawPrint className="size-4" />
              <dt className="text-muted-foreground">Raza:</dt>
              <dd>{mascota.raza}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Cake className="size-4" />
              <dt className="text-muted-foreground">Edad:</dt>
              <dd>{hoy ? edadTexto(mascota.fechaNacimiento, hoy) : "—"}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Info className="size-4" />
              <dt className="text-muted-foreground">Sexo:</dt>
              <dd>{mascota.sexo}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Scale className="size-4" />
              <dt className="text-muted-foreground">Peso:</dt>
              <dd>{mascota.peso} kg</dd>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <CalendarDays className="size-4" />
              <dt className="text-muted-foreground">Nacimiento:</dt>
              <dd>{formatearFechaLarga(mascota.fechaNacimiento)}</dd>
            </div>
          </dl>

          <div className="mt-5 rounded-3xl bg-sky p-4 text-sky-foreground">
            <p className="flex items-center gap-2 font-display text-lg font-semibold">
              <CalendarDays className="size-5" /> Próxima cita
            </p>
            {siguiente ? (
              <p className="mt-1 text-sm font-bold">
                {formatearFecha(siguiente.fecha)} · {formatearHora(siguiente.hora)} · {nombreServicio(siguiente.servicioId)}
              </p>
            ) : (
              <p className="mt-1 text-sm font-semibold">No tiene citas próximas.</p>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setEditando(true)}>
              <Pencil /> Editar información
            </Button>
            <Button asChild>
              <Link to="/citas/nueva" search={{ mascota: mascota.id }}>
                <CalendarPlus /> Agendar cita
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/vacunas" search={{ mascota: mascota.id }}>
                <Syringe /> Ver vacunas
              </Link>
            </Button>
            <Button asChild variant="sky">
              <Link to="/citas" search={{ mascota: mascota.id }}>
                <CalendarDays /> Ver citas
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <Tabs defaultValue="info">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-3xl bg-muted p-1 sm:grid-cols-4">
          <TabsTrigger value="info" className="rounded-full">Información</TabsTrigger>
          <TabsTrigger value="vacunas" className="rounded-full">Vacunas ({vacunasMascota.length})</TabsTrigger>
          <TabsTrigger value="historial" className="rounded-full">Historial médico</TabsTrigger>
          <TabsTrigger value="citas" className="rounded-full">Citas ({citasMascota.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl bg-card p-5 shadow-soft">
            <h2 className="flex items-center gap-2 text-xl">
              <HeartPulse className="size-5" /> Resumen de salud
            </h2>
            <p className="mt-2 font-bold">{textoSalud}</p>
            {salud.proximaFecha ? <p className="text-sm text-muted-foreground">Próxima fecha registrada: {formatearFechaLarga(salud.proximaFecha)}</p> : null}
            <p className="mt-2 text-xs text-muted-foreground">Es un resumen de lo que registraste; no sustituye la revisión de tu veterinario.</p>
          </div>
          <div className="rounded-3xl bg-card p-5 shadow-soft">
            <h2 className="flex items-center gap-2 text-xl">
              <NotebookPen className="size-5" /> Notas
            </h2>
            <p className="mt-2 whitespace-pre-line">{mascota.notas || "Sin notas por ahora."}</p>
          </div>
        </TabsContent>

        <TabsContent value="vacunas" className="mt-4">
          {vacunasMascota.length === 0 ? (
            <EstadoVacio titulo="Sin vacunas registradas" texto={`Aún no hay vacunas de ${mascota.nombre}.`}>
              <Button asChild>
                <Link to="/vacunas" search={{ mascota: mascota.id }}>Registrar vacuna</Link>
              </Button>
            </EstadoVacio>
          ) : (
            <ul className="space-y-3">
              {vacunasMascota.map((v) => (
                <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-card p-4 shadow-soft">
                  <div>
                    <p className="font-extrabold">{v.nombre}</p>
                    <p className="text-sm text-muted-foreground">
                      Aplicada: {v.fechaAplicacion ? formatearFecha(v.fechaAplicacion) : "—"} · Próxima: {v.proximaFecha ? formatearFecha(v.proximaFecha) : "—"}
                    </p>
                  </div>
                  <EstadoBadge estado={v.estado} />
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="historial" className="mt-4">
          {historial.length === 0 ? (
            <EstadoVacio titulo="Historial vacío" texto="Aquí aparecerán las citas completadas y las vacunas aplicadas." />
          ) : (
            <ul className="space-y-3">
              {historial.map((e) => (
                <li key={e.tipo === "cita" ? e.cita.id : e.vacuna.id} className="flex items-center gap-3 rounded-3xl bg-card p-4 shadow-soft">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent">
                    {e.tipo === "cita" ? <CalendarDays className="size-5" /> : <Syringe className="size-5" />}
                  </span>
                  <div className="min-w-0">
                    <p className="font-extrabold">{e.tipo === "cita" ? nombreServicio(e.cita.servicioId) : `Vacuna: ${e.vacuna.nombre}`}</p>
                    <p className="text-sm text-muted-foreground">{formatearFechaLarga(e.fecha)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="citas" className="mt-4">
          {citasMascota.length === 0 ? (
            <EstadoVacio titulo="Sin citas" texto={`${mascota.nombre} todavía no tiene citas.`}>
              <Button asChild>
                <Link to="/citas/nueva" search={{ mascota: mascota.id }}>Agendar cita</Link>
              </Button>
            </EstadoVacio>
          ) : (
            <ul className="space-y-3">
              {[...citasMascota]
                .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`))
                .map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-card p-4 shadow-soft">
                    <div>
                      <p className="font-extrabold">{nombreServicio(c.servicioId)}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatearFecha(c.fecha)} · {formatearHora(c.hora)}
                      </p>
                    </div>
                    <EstadoBadge estado={c.estado} />
                  </li>
                ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <MascotaFormulario abierto={editando} onCerrar={() => setEditando(false)} mascota={mascota} />

      <Dialog open={cambiandoFoto} onOpenChange={setCambiandoFoto}>
        <DialogContent className={claseDialogo}>
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Cambiar foto de {mascota.nombre}</DialogTitle>
            <DialogDescription>Pega un enlace o sube una imagen desde tu dispositivo.</DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <SelectorFoto valor={fotoNueva} onCambio={setFotoNueva} />
          </div>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setCambiandoFoto(false)}>
              Cancelar
            </Button>
            <Button onClick={guardarFoto}>Guardar foto</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
