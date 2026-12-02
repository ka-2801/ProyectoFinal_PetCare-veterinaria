import { useHoy } from "@/hooks/use-hoy";
import { cn } from "@/lib/utils";

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const DIAS = ["L", "M", "M", "J", "V", "S", "D"];

export function MiniCalendario() {
  const hoy = useHoy();

  // Hasta conocer la fecha del dispositivo se reserva el mismo espacio.
  if (!hoy) return <div className="h-64 w-full max-w-64 rounded-3xl bg-card shadow-soft" aria-hidden />;

  const anio = hoy.getFullYear();
  const mes = hoy.getMonth();
  const diasDelMes = new Date(anio, mes + 1, 0).getDate();
  const huecos = (new Date(anio, mes, 1).getDay() + 6) % 7; // semana de lunes a domingo
  const celdas: (number | null)[] = [
    ...Array.from({ length: huecos }, () => null),
    ...Array.from({ length: diasDelMes }, (_, i) => i + 1),
  ];

  return (
    <div className="w-full max-w-64 rounded-3xl bg-card p-4 shadow-soft" aria-label={`Calendario de ${MESES[mes] ?? ""} ${anio}`}>
      <p className="text-center font-display text-base font-semibold">
        {MESES[mes]} {anio}
      </p>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs">
        {DIAS.map((d, i) => (
          <span key={i} className="py-1 font-extrabold text-muted-foreground">
            {d}
          </span>
        ))}
        {celdas.map((dia, i) => (
          <span
            key={i}
            {...(dia === hoy.getDate() ? { "aria-current": "date" as const } : {})}
            className={cn(
              "flex aspect-square items-center justify-center rounded-full font-semibold",
              dia === hoy.getDate() && "bg-primary font-extrabold shadow-soft",
            )}
          >
            {dia}
          </span>
        ))}
      </div>
    </div>
  );
}
