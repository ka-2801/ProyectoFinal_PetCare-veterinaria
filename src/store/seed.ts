import imgBano from "@/assets/servicio-bano.webp";
import imgConsulta from "@/assets/servicio-consulta.webp";
import imgDesparasitacion from "@/assets/servicio-desparasitacion.webp";
import imgRevision from "@/assets/servicio-revision.webp";
import imgUnas from "@/assets/servicio-unas.webp";
import imgVacunacion from "@/assets/servicio-vacunacion.webp";

import type { DatosPetCare, Servicio } from "./types";

const unsplash = (id: string, w = 600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${w}&q=75`;

export const SERVICIOS: Servicio[] = [
  {
    id: "srv-consulta",
    nombre: "Consulta general",
    descripcion: "Valoración completa del estado de salud de tu mascota.",
    descripcionLarga:
      "Una revisión de pies a cola con nuestro médico veterinario: escuchamos tus dudas, exploramos a tu mascota y te damos un plan claro de cuidados o tratamiento.",
    incluye: ["Exploración física", "Toma de peso y temperatura", "Recomendaciones de cuidado"],
    precio: 150,
    imagen: imgConsulta,
  },
  {
    id: "srv-vacunacion",
    nombre: "Vacunación",
    descripcion: "Aplicación de vacunas y actualización de su cartilla.",
    descripcionLarga:
      "Aplicamos la vacuna que le corresponde según su edad y especie, registramos la dosis en su cartilla y te avisamos cuándo toca el siguiente refuerzo.",
    incluye: ["Revisión previa", "Aplicación de la vacuna", "Registro en cartilla"],
    precio: 150,
    imagen: imgVacunacion,
  },
  {
    id: "srv-desparasitacion",
    nombre: "Desparasitación",
    descripcion: "Protección interna y externa contra parásitos.",
    descripcionLarga:
      "Elegimos el desparasitante adecuado para el peso y tamaño de tu mascota. El precio varía según el producto y la talla.",
    incluye: ["Desparasitante interno o externo", "Dosis según peso", "Calendario de refuerzos"],
    precio: 100,
    precioMax: 350,
    imagen: imgDesparasitacion,
  },
  {
    id: "srv-bano",
    nombre: "Baño y estética",
    descripcion: "Baño, secado, cepillado y corte para que luzca increíble.",
    descripcionLarga:
      "Un día de spa: baño con shampoo suave, secado, cepillado y corte de pelo según su raza o como tú lo prefieras.",
    incluye: ["Baño y secado", "Cepillado", "Corte de pelo", "Limpieza de oídos"],
    precio: 350,
    imagen: imgBano,
  },
  {
    id: "srv-revision",
    nombre: "Revisión médica",
    descripcion: "Chequeo a fondo para detectar a tiempo cualquier problema.",
    descripcionLarga:
      "Un chequeo más detallado que la consulta general, ideal para mascotas mayores o con algún padecimiento que requiere seguimiento.",
    incluye: ["Exploración detallada", "Revisión dental y de articulaciones", "Plan de seguimiento"],
    precio: 300,
    imagen: imgRevision,
  },
  {
    id: "srv-unas",
    nombre: "Corte de uñas",
    descripcion: "Corte seguro y sin estrés para sus patitas.",
    descripcionLarga:
      "Recortamos y limamos sus uñas con cuidado para evitar molestias al caminar y rasguños en casa.",
    incluye: ["Corte de uñas", "Limado", "Revisión de almohadillas"],
    precio: 200,
    imagen: imgUnas,
  },
];

export const DATOS_INICIALES: DatosPetCare = {
  usuario: {
    id: "usr-karen",
    nombre: "Karen Rodriguez",
    correo: "karen.rodriguez@petcare.mx",
    telefono: "33 1234 5678",
    foto: unsplash("photo-1494790108377-be9c29b29330", 200),
    preferencias: { notificaciones: true, recordatorios: true },
  },
  mascotas: [
    {
      id: "pet-choco",
      usuarioId: "usr-karen",
      nombre: "Choco",
      especie: "Perro",
      raza: "Criollo café",
      fechaNacimiento: "2015-08-14",
      sexo: "Macho",
      peso: 32,
      foto: unsplash("photo-1518717758536-85ae29035b6d"),
      notas: "Tranquilo y muy noble. Le encantan los paseos cortos.",
    },
    {
      id: "pet-luna",
      usuarioId: "usr-karen",
      nombre: "Luna",
      especie: "Gato",
      raza: "Domestic Shorthair",
      fechaNacimiento: "2024-05-20",
      sexo: "Hembra",
      peso: 5,
      foto: unsplash("photo-1574158622682-e40e69881006"),
      notas: "Curiosa y juguetona. Un poco nerviosa en el transportín.",
    },
  ],
  citas: [
    {
      id: "cita-1",
      mascotaId: "pet-choco",
      servicioId: "srv-consulta",
      fecha: "2026-12-10",
      hora: "11:00",
      motivo: "Revisión de rutina",
      estado: "Confirmada",
    },
    {
      id: "cita-2",
      mascotaId: "pet-luna",
      servicioId: "srv-vacunacion",
      fecha: "2026-11-15",
      hora: "16:30",
      motivo: "Refuerzo de triple felina",
      estado: "Completada",
    },
    {
      id: "cita-3",
      mascotaId: "pet-choco",
      servicioId: "srv-bano",
      fecha: "2026-10-22",
      hora: "10:00",
      motivo: "Baño mensual",
      estado: "Cancelada",
    },
  ],
  vacunas: [
    {
      id: "vac-1",
      mascotaId: "pet-choco",
      nombre: "Antirrábica",
      fechaAplicacion: "2026-03-10",
      proximaFecha: "2027-03-10",
      veterinario: "MVZ. Ana Torres",
      observaciones: "Sin reacciones.",
      estado: "Aplicada",
    },
    {
      id: "vac-2",
      mascotaId: "pet-choco",
      nombre: "Séxtuple",
      fechaAplicacion: null,
      proximaFecha: "2026-12-20",
      veterinario: "MVZ. Ana Torres",
      observaciones: "Refuerzo anual.",
      estado: "Próxima",
    },
    {
      id: "vac-3",
      mascotaId: "pet-luna",
      nombre: "Triple felina",
      fechaAplicacion: "2026-11-15",
      proximaFecha: "2027-11-15",
      veterinario: "MVZ. Luis Mendoza",
      observaciones: "Se portó muy bien.",
      estado: "Aplicada",
    },
    {
      id: "vac-4",
      mascotaId: "pet-luna",
      nombre: "Leucemia felina",
      fechaAplicacion: null,
      proximaFecha: null,
      veterinario: "",
      observaciones: "Por agendar.",
      estado: "Pendiente",
    },
  ],
};

export const CONSEJOS: string[] = [
  "Mantén siempre agua fresca y limpia al alcance de tu mascota, sobre todo en días calurosos.",
  "Cepillar sus dientes dos o tres veces por semana previene el sarro y el mal aliento.",
  "Un paseo diario, aunque sea corto, mejora su ánimo y ayuda a mantener un peso saludable.",
  "Revisa sus orejas y patitas después de cada paseo para detectar garrapatas o heridas.",
  "Lleva a tu mascota a revisión al menos una vez al año, aunque la veas sana.",
  "Evita darle chocolate, uvas, cebolla o ajo: son tóxicos para perros y gatos.",
];
