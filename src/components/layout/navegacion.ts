import { CalendarDays, HeartHandshake, Home, PawPrint, Syringe, UserRound } from "lucide-react";

export const MENU = [
  { to: "/", etiqueta: "Inicio", corta: "Inicio", icono: Home, movil: true },
  { to: "/mascotas", etiqueta: "Mis mascotas", corta: "Mascotas", icono: PawPrint, movil: true },
  { to: "/citas", etiqueta: "Mis citas", corta: "Citas", icono: CalendarDays, movil: true },
  { to: "/vacunas", etiqueta: "Vacunas", corta: "Vacunas", icono: Syringe, movil: false },
  { to: "/servicios", etiqueta: "Servicios", corta: "Servicios", icono: HeartHandshake, movil: false },
  { to: "/perfil", etiqueta: "Mi perfil", corta: "Perfil", icono: UserRound, movil: true },
] as const;
