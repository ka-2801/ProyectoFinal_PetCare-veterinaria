import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, CalendarPlus, ChevronRight, HeartHandshake, Lightbulb, PawPrint, Plus, RefreshCw, Syringe } from "lucide-react";
import { useEffect, useState, type ComponentType } from "react";

import heroMascotas from "@/assets/hero-mascotas.webp";
import { EstadoBadge } from "@/components/EstadoBadge";
import { Button } from "@/components/ui/button";
import { useHoy } from "@/hooks/use-hoy";
import { cn } from "@/lib/utils";
import { usePetCare } from "@/store/petcare-store";
import { CONSEJOS } from "@/store/seed";
import { aISO, contarVacunasPendientes, formatearFecha, formatearHora, proximasCitas } from "@/store/selectors";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Inicio · PetCare" },
      { name: "description", content: "Tu resumen en PetCare: mascotas registradas, próximas citas, vacunas pendientes y servicios veterinarios." },
      { property: "og:title", content: "Inicio · PetCare" },
      { property: "og:description", content: "Tu resumen en PetCare: mascotas registradas, próximas citas, vacunas pendientes y servicios veterinarios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Inicio,
});

function Contador({
  to,
  icono: Icono,
  valor,
  etiqueta,
  color,
}: {
  to: "/mascotas" | "/citas" | "/vacunas" | "/servicios";
  icono: ComponentType<{ className?: string }>;
  valor: string;
  etiqueta: string;
  color: string;
}) {
  return (
    <Link to={to} className="group flex flex-col rounded-3xl bg-card p-4 shadow-soft transition-shadow hover:shadow-lift sm:p-5">
      <span className={cn("flex size-11 items-center justify-center rounded-2xl", color)}>
        <Icono className="size-5" />
      </span>
      <span className="mt-3 font-display text-2xl font-semibold leading-tight sm:text-3xl">{valor}</span>
      <span className="mt-1 flex items-center justify-between gap-1 text-sm font-bold text-muted-foreground">
        {etiqueta}
        <ChevronRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

function Inicio() {
  const { usuario, mascotas, citas, vacunas, servicios } = usePetCare();
  const hoy = useHoy();
  const proximas = proximasCitas(citas, hoy ? aISO(hoy) : "");
  const siguiente = proximas[0];

  // El consejo se elige al azar en el dispositivo, después del primer render.
  const [consejo, setConsejo] = useState(0);
  useEffect(() => setConsejo(Math.floor(Math.random() * CONSEJOS.length)), []);

  const primerNombre = usuario.nombre.split(" ")[0] ?? usuario.nombre;

  return (
    <div className="space-y-6">
      {/* Bienvenida */}
      <section className="grid items-center gap-6 overflow-hidden rounded-[2rem] bg-primary p-6 shadow-soft sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-card/70 px-3 py-1 text-xs font-extrabold">
            <PawPrint className="size-3.5" /> Tu espacio veterinario
          </p>
          <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">¡Bienvenida, {primerNombre}!</h1>
          <p className="mt-2 max-w-md text-base text-foreground/80">
            Aquí tienes todo lo de tus peludos en un solo lugar: citas, vacunas y cuidados.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
            <Button asChild className="bg-foreground text-background hover:brightness-110">
              <Link to="/mascotas">
                <Plus /> Agregar mascota
              </Link>
            </Button>
            <Button asChild variant="accent">
              <Link to="/citas/nueva">
                <CalendarPlus /> Agendar cita
              </Link>
            </Button>
            <Button asChild variant="outline" className="border-transparent">
              <Link to="/mascotas">Ver mis mascotas</Link>
            </Button>
            <Button asChild variant="outline" className="border-transparent">
              <Link to="/citas">Ver mis citas</Link>
            </Button>
          </div>
        </div>
        <img
          src={heroMascotas}
          alt="Ilustración de un perro café y una gata gris sentados juntos"
          width={960}
          height={720}
          fetchPriority="high"
          className="mx-auto aspect-[4/3] w-full max-w-sm rounded-[1.75rem] object-cover"
        />
      </section>

      {/* Contadores */}
      <section aria-label="Resumen" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Contador to="/mascotas" icono={PawPrint} valor={String(mascotas.length)} etiqueta="Mascotas registradas" color="bg-primary" />
        <Contador
          to="/citas"
          icono={CalendarDays}
          valor={siguiente ? formatearFecha(siguiente.fecha) : "Sin citas"}
          etiqueta="Cita próxima"
          color="bg-sky"
        />
        <Contador to="/vacunas" icono={Syringe} valor={String(contarVacunasPendientes(vacunas))} etiqueta="Vacunas pendientes" color="bg-rose" />
        <Contador to="/servicios" icono={HeartHandshake} valor={String(servicios.length)} etiqueta="Servicios" color="bg-secondary" />
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {/* Próximas citas */}
        <section className="rounded-[2rem] bg-card p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl">Próximas citas</h2>
            <Link to="/citas" className="shrink-0 text-sm font-extrabold underline-offset-4 hover:underline">
              Ver todas
            </Link>
          </div>
          {proximas.length === 0 ? (
            <div className="mt-4 rounded-3xl bg-muted p-6 text-center">
              <p className="font-bold">No tienes citas próximas.</p>
              <Button asChild size="sm" className="mt-3">
                <Link to="/citas/nueva">Agendar cita</Link>
              </Button>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {proximas.map((cita) => {
                const mascota = mascotas.find((m) => m.id === cita.mascotaId);
                const servicio = servicios.find((s) => s.id === cita.servicioId);
                return (
                  <li key={cita.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-muted p-3 sm:gap-4 sm:p-4">
                    {mascota ? (
                      <img src={mascota.foto} alt="" width={56} height={56} loading="lazy" className="size-14 rounded-2xl object-cover" />
                    ) : (
                      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary">
                        <PawPrint className="size-6" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-semibold">{mascota?.nombre ?? "Mascota"}</p>
                      <p className="truncate text-sm font-bold">{servicio?.nombre ?? "Servicio"}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {formatearFecha(cita.fecha)} · {formatearHora(cita.hora)}
                      </p>
                    </div>
                    <EstadoBadge estado={cita.estado} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Consejo de cuidado */}
        <section className="flex flex-col rounded-[2rem] bg-accent p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-card">
              <Lightbulb className="size-5" />
            </span>
            <h2 className="text-2xl">Consejo de cuidado</h2>
          </div>
          <p className="mt-4 flex-1 text-lg font-semibold leading-relaxed" aria-live="polite">
            {CONSEJOS[consejo]}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 self-start border-transparent"
            onClick={() => setConsejo((c) => (c + 1) % CONSEJOS.length)}
          >
            <RefreshCw /> Otro consejo
          </Button>
        </section>
      </div>
    </div>
  );
}
