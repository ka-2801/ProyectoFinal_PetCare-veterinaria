/** Reglas de los formularios. Cada función devuelve un mensaje por campo con error; vacío si todo está bien. */
export type Errores<Campo extends string> = Partial<Record<Campo, string>>;

export function validarCita(
  cita: { mascotaId: string; servicioId: string; fecha: string; hora: string },
  hoyISO: string,
): Errores<"mascotaId" | "servicioId" | "fecha" | "hora"> {
  const e: Errores<"mascotaId" | "servicioId" | "fecha" | "hora"> = {};
  if (!cita.mascotaId) e.mascotaId = "Selecciona la mascota que va a la cita.";
  if (!cita.servicioId) e.servicioId = "Elige un servicio.";
  if (!cita.fecha) e.fecha = "Elige una fecha en el calendario.";
  else if (cita.fecha < hoyISO) e.fecha = "La fecha no puede ser anterior a hoy.";
  if (!cita.hora) e.hora = "Elige un horario disponible.";
  return e;
}

export function validarMascota(
  m: { nombre: string; especie: string; raza: string; fechaNacimiento: string; peso: string },
  hoyISO: string,
): Errores<"nombre" | "especie" | "raza" | "fechaNacimiento" | "peso"> {
  const e: Errores<"nombre" | "especie" | "raza" | "fechaNacimiento" | "peso"> = {};
  if (!m.nombre.trim()) e.nombre = "Escribe el nombre de tu mascota.";
  if (!m.especie.trim()) e.especie = "Elige la especie.";
  if (!m.raza.trim()) e.raza = "Escribe la raza (o \"Mestizo\").";
  if (!m.fechaNacimiento) e.fechaNacimiento = "Indica su fecha de nacimiento.";
  else if (m.fechaNacimiento > hoyISO) e.fechaNacimiento = "La fecha de nacimiento no puede ser futura.";
  const peso = Number(m.peso);
  if (!m.peso.trim() || !Number.isFinite(peso) || peso <= 0) e.peso = "Escribe un peso mayor a 0 kg.";
  return e;
}

export function validarVacuna(v: {
  mascotaId: string;
  nombre: string;
  fechaAplicacion: string;
  proximaFecha: string;
}): Errores<"mascotaId" | "nombre" | "fechaAplicacion" | "proximaFecha"> {
  const e: Errores<"mascotaId" | "nombre" | "fechaAplicacion" | "proximaFecha"> = {};
  if (!v.mascotaId) e.mascotaId = "Selecciona una mascota.";
  if (!v.nombre.trim()) e.nombre = "Escribe el nombre de la vacuna.";
  if (!v.fechaAplicacion && !v.proximaFecha) e.fechaAplicacion = "Indica la fecha de aplicación o la próxima fecha.";
  if (v.fechaAplicacion && v.proximaFecha && v.proximaFecha <= v.fechaAplicacion) {
    e.proximaFecha = "La próxima fecha debe ser posterior a la de aplicación.";
  }
  return e;
}

/** Solo los dígitos de un teléfono. */
export const soloDigitos = (texto: string) => texto.replace(/\D/g, "");

export function validarPerfil(p: { nombre: string; correo: string; telefono: string }): Errores<"nombre" | "correo" | "telefono"> {
  const e: Errores<"nombre" | "correo" | "telefono"> = {};
  if (!p.nombre.trim()) e.nombre = "Escribe tu nombre.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.correo.trim())) e.correo = "Escribe un correo válido, por ejemplo nombre@correo.com.";
  if (soloDigitos(p.telefono).length !== 10) e.telefono = "El teléfono debe tener 10 dígitos.";
  return e;
}

export const sinErrores = (e: Partial<Record<string, string>>) => Object.keys(e).length === 0;
