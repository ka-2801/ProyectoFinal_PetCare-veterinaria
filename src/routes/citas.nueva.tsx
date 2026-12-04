import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CalendarCheck, CalendarDays, Clock, MessageSquareText, PawPrint, Stethoscope } from "lucide-react";
import { useState, type ReactNode } from "react";
import { es } from "date-fns/locale";
import { toast } from "sonner";

import { claseCampo } from "@/components/Campo";
import { CargandoLista, Encabezado, EstadoVacio } from "@/components/EstadoVacio";
import { Foto } from "@/components/Foto";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { useHoy } from "@/hooks/use-hoy";
import { cn } from "@/lib/utils";
import { usePetCare } from "@/store/petcare-store";
import { aHora, aISO, formatearFechaLarga, formatearHora, formatearPrecio, horariosDisponibles } from "@/store/selectors";
import { validarCita } from "@/store/validaciones";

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

function Paso({ numero, titulo, icono: Icono, error, children }: { numero: number; titulo: string; icono: typeof PawPrint; error?: string | undefined; children: ReactNode }) {
  return (
    <section className="rounded-[2rem] bg-card p-5 shadow-soft sm:p-6">
      <h2 className="flex items-center gap-3 text-xl">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-display text-base font-semibold">{numero}</span>
        <Icono className="size-5" aria-hidden />
        {titulo}
      </h2>
      <div className="mt-4">{children}</div>
      {error ? (
        <p role="alert" className="mt-3 text-sm font-bold text-destructive">
          {error}
        </p>
      ) : null}
    </section>
  );
}

function NuevaCita() {
  const { servicio: servicioInicial, mascota: mascotaInicial } = Route.useSearch();
  const { mascotas, servicios, citas, listo, agregarCita } = usePetCare();
  const hoy = useHoy();
  const navigate = useNavigate();

  const [mascotaId, setMascotaId] = useState(mascotaInicial ?? "");
  const [servicioId, setServicioId] = useState(servicioInicial ?? "");
  const [fecha, setFecha] = useState<Date | undefined>(undefined);
  const [hora, setHora] = useState("");
  const [motivo, setMotivo] = useState("");
  const [errores, setErrores] = useState<ReturnType<typeof validarCita>>({});
  const [guardando, setGuardando] = useState(false);

  if (!listo) return <CargandoLista />;

  if (mascotas.length === 0) {
    return (
      <EstadoVacio titulo="Primero registra una mascota" texto="Necesitas al menos una mascota para agendar una cita.">
        <Button asChild>
          <Link to="/mascotas">Ir a Mis mascotas</Link>
        </Button>
      </EstadoVacio>
    );
  }

  // Si el enlace traía un id que ya no existe, se trata como "sin elegir".
  const mascota = mascotas.find((m) => m.id === mascotaId);
  const servicio = servicios.find((s) => s.id === servicioId);
  const hoyISO = hoy ? aISO(hoy) : "";
  const fechaISO = fecha ? aISO(fecha) : "";
  const libres = fechaISO && hoy ? horariosDisponibles(citas, fechaISO, { hoyISO, hora: aHora(hoy) }) : [];

  async function confirmar() {
    const datos = { mascotaId: mascota?.id ?? "", servicioId: servicio?.id ?? "", fecha: fechaISO, hora };
    const encontrados = validarCita(datos, hoyISO);
    if (!encontrados.hora && !libres.includes(hora)) encontrados.hora = "Ese horario ya no está disponible. Elige otro.";
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) {
      toast.error("Completa los datos obligatorios de la cita.");
      return;
    }
    setGuardando(true);
    try {
      await agregarCita({ ...datos, motivo: motivo.trim(), estado: "Pendiente" });
      toast.success("¡Cita agendada!", { description: `${servicio?.nombre} para ${mascota?.nombre} el ${formatearFechaLarga(fechaISO)} a las ${formatearHora(hora)}.` });
      void navigate({ to: "/citas" });
    } catch (error) {
      toast.error("No se pudo guardar la cita.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="space-y-6">
      <Encabezado sobre={<><CalendarDays className="size-4" /> Nueva cita</>} titulo="Agendar cita" texto="Elige a tu mascota, el servicio, la fecha y el horario. Todo se guarda en Mis citas." />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <Paso numero={1} titulo="Selecciona tu mascota" icono={PawPrint} error={errores.mascotaId}>
            <div role="radiogroup" aria-label="Mascota" className="grid gap-3 sm:grid-cols-2">
              {mascotas.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={mascota?.id === m.id}
                  onClick={() => setMascotaId(m.id)}
                  className={cn("flex items-center gap-3 rounded-3xl border-2 p-3 text-left transition-colors", mascota?.id === m.id ? "border-primary-strong bg-primary/30" : "border-border hover:bg-muted")}
                >
                  <Foto src={m.foto} alt="" className="size-14 rounded-full" />
                  <span className="min-w-0">
                    <span className="block truncate font-extrabold">{m.nombre}</span>
                    <span className="block truncate text-sm text-muted-foreground">{m.raza}</span>
                  </span>
                </button>
              ))}
            </div>
          </Paso>

          <Paso numero={2} titulo="Elige un servicio" icono={Stethoscope} error={errores.servicioId}>
            <div role="radiogroup" aria-label="Servicio" className="grid gap-2 sm:grid-cols-2">
              {servicios.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={servicio?.id === s.id}
                  onClick={() => setServicioId(s.id)}
                  className={cn("flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors", servicio?.id === s.id ? "border-primary-strong bg-primary/30" : "border-border hover:bg-muted")}
                >
                  <span className="font-extrabold">{s.nombre}</span>
                  <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-extrabold">{formatearPrecio(s)} MXN</span>
                </button>
              ))}
            </div>
          </Paso>

          <Paso numero={3} titulo="Selecciona una fecha" icono={CalendarDays} error={errores.fecha}>
            <div className="flex justify-center overflow-x-auto rounded-3xl bg-background">
              <Calendar
                mode="single"
                locale={es}
                selected={fecha}
                onSelect={(d) => {
                  setFecha(d);
                  setHora("");
                }}
                disabled={hoy ? { before: hoy } : true}
                {...(hoy ? { defaultMonth: hoy } : {})}
              />
            </div>
          </Paso>

          <Paso numero={4} titulo="Elige un horario" icono={Clock} error={errores.hora}>
            {!fecha ? (
              <p className="text-sm text-muted-foreground">Primero elige una fecha en el calendario.</p>
            ) : libres.length === 0 ? (
              <p className="text-sm font-bold">No quedan horarios libres ese día. Prueba con otra fecha.</p>
            ) : (
              <div role="radiogroup" aria-label="Horario" className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
                {libres.map((h) => (
                  <button
                    key={h}
                    type="button"
                    role="radio"
                    aria-checked={hora === h}
                    onClick={() => setHora(h)}
                    className={cn("rounded-full border-2 px-2 py-2 text-sm font-extrabold transition-colors", hora === h ? "border-primary-strong bg-primary" : "border-border hover:bg-muted")}
                  >
                    {formatearHora(h)}
                  </button>
                ))}
              </div>
            )}
          </Paso>

          <Paso numero={5} titulo="Motivo de la consulta (opcional)" icono={MessageSquareText}>
            <label htmlFor="motivo" className="sr-only">
              Motivo de la cita
            </label>
            <textarea id="motivo" rows={3} maxLength={200} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Describe brevemente el motivo…" className={claseCampo} />
          </Paso>
        </div>

        <aside className="h-fit rounded-[2rem] bg-secondary/50 p-5 shadow-soft lg:sticky lg:top-24">
          <h2 className="flex items-center gap-2 text-xl">
            <CalendarCheck className="size-5" /> Resumen de tu cita
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="font-extrabold text-muted-foreground">Mascota</dt>
              <dd className="font-bold">{mascota?.nombre ?? "Sin elegir"}</dd>
            </div>
            <div>
              <dt className="font-extrabold text-muted-foreground">Servicio</dt>
              <dd className="font-bold">{servicio ? `${servicio.nombre} · ${formatearPrecio(servicio)} MXN` : "Sin elegir"}</dd>
            </div>
            <div>
              <dt className="font-extrabold text-muted-foreground">Fecha y hora</dt>
              <dd className="font-bold">{fechaISO ? formatearFechaLarga(fechaISO) : "Sin elegir"}{hora ? ` · ${formatearHora(hora)}` : ""}</dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-col gap-2">
            <Button size="lg" onClick={() => void confirmar()} disabled={guardando}>
              <CalendarCheck /> {guardando ? "Guardando…" : "Confirmar cita"}
            </Button>
            <Button asChild variant="outline">
              <Link to="/citas">Cancelar</Link>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
