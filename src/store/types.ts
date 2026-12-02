export type EstadoCita = "Pendiente" | "Confirmada" | "Cancelada" | "Completada";
export type EstadoVacuna = "Aplicada" | "Pendiente" | "Próxima";

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  telefono: string;
  foto: string;
  preferencias: { notificaciones: boolean; recordatorios: boolean };
}

export interface Mascota {
  id: string;
  usuarioId: string;
  nombre: string;
  especie: string;
  raza: string;
  /** AAAA-MM-DD */
  fechaNacimiento: string;
  sexo: "Macho" | "Hembra";
  /** kg */
  peso: number;
  foto: string;
  notas: string;
}

export interface Servicio {
  id: string;
  nombre: string;
  descripcion: string;
  descripcionLarga: string;
  incluye: string[];
  /** MXN. Con precioMax, es el precio "desde". */
  precio: number;
  precioMax?: number;
  imagen: string;
}

export interface Cita {
  id: string;
  mascotaId: string;
  servicioId: string;
  /** AAAA-MM-DD */
  fecha: string;
  /** HH:mm (24 h) */
  hora: string;
  motivo: string;
  estado: EstadoCita;
}

export interface Vacuna {
  id: string;
  mascotaId: string;
  nombre: string;
  fechaAplicacion: string | null;
  proximaFecha: string | null;
  veterinario: string;
  observaciones: string;
  estado: EstadoVacuna;
}

/** Lo que se guarda en el navegador. Los servicios son catálogo fijo y no se guardan. */
export interface DatosPetCare {
  usuario: Usuario;
  mascotas: Mascota[];
  citas: Cita[];
  vacunas: Vacuna[];
}
