import { cn } from "@/lib/utils";
import type { EstadoCita, EstadoVacuna } from "@/store/types";

const ESTILOS: Record<EstadoCita | EstadoVacuna, string> = {
  Pendiente: "bg-accent text-accent-foreground",
  Confirmada: "bg-sky text-sky-foreground",
  Cancelada: "bg-rose text-rose-foreground",
  Completada: "bg-secondary text-secondary-foreground",
  Aplicada: "bg-secondary text-secondary-foreground",
  Próxima: "bg-sky text-sky-foreground",
};

export function EstadoBadge({ estado, className }: { estado: EstadoCita | EstadoVacuna; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-extrabold", ESTILOS[estado], className)}>
      {estado}
    </span>
  );
}
