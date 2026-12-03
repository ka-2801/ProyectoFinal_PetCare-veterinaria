import type { Cita, EstadoVacuna, Servicio, Vacuna } from "./types";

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

const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** "2026-12-10" → "10 de diciembre de 2026" */
export function formatearFechaLarga(iso: string): string {
  const [a, m, d] = partes(iso);
  return `${d} de ${MESES_LARGOS[m - 1] ?? ""} de ${a}`;
}

/** Hora local como HH:mm. */
export function aHora(fecha: Date): string {
  return `${String(fecha.getHours()).padStart(2, "0")}:${String(fecha.getMinutes()).padStart(2, "0")}`;
}

/** Horarios de atención: cada media hora de 9:00 a.m. a 6:00 p.m. (última cita a las 5:30 p.m.). */
export const HORARIOS: string[] = Array.from({ length: 18 }, (_, i) => {
  const h = 9 + Math.floor(i / 2);
  return `${String(h).padStart(2, "0")}:${i % 2 === 0 ? "00" : "30"}`;
});

/** Horarios libres de una fecha: quita los ocupados por citas no canceladas y, si la fecha es hoy, los que ya pasaron. */
export function horariosDisponibles(citas: Cita[], fecha: string, ahora?: { hoyISO: string; hora: string }): string[] {
  const ocupados = new Set(citas.filter((c) => c.fecha === fecha && c.estado !== "Cancelada").map((c) => c.hora));
  return HORARIOS.filter((h) => !ocupados.has(h) && !(ahora && fecha === ahora.hoyISO && h <= ahora.hora));
}

const esActiva = (c: Cita) => c.estado === "Pendiente" || c.estado === "Confirmada";
const cuando = (c: Cita) => `${c.fecha} ${c.hora}`;

export function citaActiva(cita: Cita): boolean {
  return esActiva(cita);
}

/** Agrupa por estado, nunca por fecha: una cita solo pasa a "anteriores" cuando se marca como Completada. */
export function agruparCitas(citas: Cita[]): { proximas: Cita[]; anteriores: Cita[]; canceladas: Cita[] } {
  return {
    proximas: citas.filter(esActiva).sort((x, y) => cuando(x).localeCompare(cuando(y))),
    anteriores: citas.filter((c) => c.estado === "Completada").sort((x, y) => cuando(y).localeCompare(cuando(x))),
    canceladas: citas.filter((c) => c.estado === "Cancelada").sort((x, y) => cuando(y).localeCompare(cuando(x))),
  };
}

/** El estado de una vacuna se deduce de sus fechas. */
export function estadoDeVacuna(fechaAplicacion: string | null, proximaFecha: string | null): EstadoVacuna {
  if (fechaAplicacion) return "Aplicada";
  return proximaFecha ? "Próxima" : "Pendiente";
}

export interface EstadoVacunacion {
  estado: "Al día" | "Pendiente" | "Sin registros";
  pendientes: number;
  proximaFecha: string | null;
}

/** Resumen de vacunación de UNA mascota (pasa solo sus vacunas). */
export function estadoVacunacion(vacunas: Vacuna[], hoyISO: string): EstadoVacunacion {
  if (vacunas.length === 0) return { estado: "Sin registros", pendientes: 0, proximaFecha: null };
  const sinAplicar = vacunas.filter((v) => v.estado !== "Aplicada");
  const fechas = (lista: Vacuna[]) => lista.map((v) => v.proximaFecha).filter((f): f is string => f !== null).sort();
  const proximaFecha = fechas(sinAplicar)[0] ?? fechas(vacunas).find((f) => f >= hoyISO) ?? null;
  return { estado: sinAplicar.length === 0 ? "Al día" : "Pendiente", pendientes: sinAplicar.length, proximaFecha };
}

export type EventoMedico = { tipo: "cita"; fecha: string; cita: Cita } | { tipo: "vacuna"; fecha: string; vacuna: Vacuna };

/** Citas completadas y vacunas aplicadas de una mascota, de la más reciente a la más antigua. */
export function historialMedico(citas: Cita[], vacunas: Vacuna[], mascotaId: string): EventoMedico[] {
  const eventos: EventoMedico[] = [];
  for (const cita of citas) {
    if (cita.mascotaId === mascotaId && cita.estado === "Completada") eventos.push({ tipo: "cita", fecha: cita.fecha, cita });
  }
  for (const vacuna of vacunas) {
    if (vacuna.mascotaId === mascotaId && vacuna.fechaAplicacion) eventos.push({ tipo: "vacuna", fecha: vacuna.fechaAplicacion, vacuna });
  }
  return eventos.sort((x, y) => y.fecha.localeCompare(x.fecha));
}
