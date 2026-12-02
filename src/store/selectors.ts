import type { Cita, Servicio, Vacuna } from "./types";

const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function partes(iso: string): [number, number, number] {
  const [a = 0, m = 1, d = 1] = iso.split("-").map(Number);
  return [a, m, d];
}

/** Fecha local como AAAA-MM-DD. */
export function aISO(fecha: Date): string {
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${m}-${d}`;
}

/** Edad calculada desde la fecha de nacimiento. */
export function calcularEdad(fechaNacimiento: string, hoy: Date): { anios: number; meses: number } {
  const [a, m, d] = partes(fechaNacimiento);
  let meses = (hoy.getFullYear() - a) * 12 + (hoy.getMonth() + 1 - m);
  if (hoy.getDate() < d) meses -= 1;
  meses = Math.max(0, meses);
  return { anios: Math.floor(meses / 12), meses: meses % 12 };
}

export function edadTexto(fechaNacimiento: string, hoy: Date): string {
  const { anios, meses } = calcularEdad(fechaNacimiento, hoy);
  if (anios >= 1) return `${anios} ${anios === 1 ? "año" : "años"}`;
  return `${meses} ${meses === 1 ? "mes" : "meses"}`;
}

/** Citas activas (Pendiente o Confirmada) de hoy en adelante, de la más cercana a la más lejana. */
export function proximasCitas(citas: Cita[], hoyISO: string): Cita[] {
  return citas
    .filter((c) => (c.estado === "Pendiente" || c.estado === "Confirmada") && c.fecha >= hoyISO)
    .sort((x, y) => `${x.fecha} ${x.hora}`.localeCompare(`${y.fecha} ${y.hora}`));
}

/** Vacunas que aún no se aplican (Pendiente o Próxima). */
export function contarVacunasPendientes(vacunas: Vacuna[]): number {
  return vacunas.filter((v) => v.estado !== "Aplicada").length;
}

/** "2026-12-10" → "10 dic 2026" */
export function formatearFecha(iso: string): string {
  const [a, m, d] = partes(iso);
  return `${d} ${MESES_CORTOS[m - 1] ?? ""} ${a}`;
}

/** "11:00" → "11:00 a.m." */
export function formatearHora(hora: string): string {
  const [h = 0, min = 0] = hora.split(":").map(Number);
  const sufijo = h < 12 ? "a.m." : "p.m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(min).padStart(2, "0")} ${sufijo}`;
}

export function formatearPrecio(servicio: Pick<Servicio, "precio" | "precioMax">): string {
  if (servicio.precioMax !== undefined) return `Desde $${servicio.precio} a $${servicio.precioMax}`;
  return `$${servicio.precio}`;
}
