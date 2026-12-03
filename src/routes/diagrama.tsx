import { createFileRoute } from "@tanstack/react-router";
import { Workflow } from "lucide-react";

import { Encabezado } from "@/components/EstadoVacio";

export const Route = createFileRoute("/diagrama")({
  head: () => ({
    meta: [
      { title: "Cómo funciona PetCare · PetCare" },
      { name: "description", content: "Diagrama de las pantallas de PetCare, sus acciones y los datos que comparten." },
      { property: "og:title", content: "Cómo funciona PetCare · PetCare" },
      { property: "og:description", content: "Diagrama de las pantallas de PetCare, sus acciones y los datos que comparten." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Diagrama,
});

interface Nodo {
  x: number;
  y: number;
  titulo: string;
  ruta: string;
}

const W = 190;
const H = 64;

const NODOS: Record<string, Nodo> = {
  inicio: { x: 405, y: 20, titulo: "Inicio", ruta: "/" },
  servicios: { x: 30, y: 170, titulo: "Servicios", ruta: "/servicios" },
  mascotas: { x: 405, y: 170, titulo: "Mis mascotas", ruta: "/mascotas" },
  miperfil: { x: 780, y: 170, titulo: "Mi perfil", ruta: "/perfil" },
  ficha: { x: 405, y: 320, titulo: "Perfil de mascota", ruta: "/mascotas/:id" },
  vacunas: { x: 30, y: 470, titulo: "Vacunas", ruta: "/vacunas" },
  agendar: { x: 405, y: 470, titulo: "Agendar cita", ruta: "/citas/nueva" },
  citas: { x: 780, y: 470, titulo: "Mis citas", ruta: "/citas" },
};

const FLECHAS: { de: string; a: string; texto: string }[] = [
  { de: "inicio", a: "mascotas", texto: "Ver mis mascotas" },
  { de: "inicio", a: "servicios", texto: "Ver servicios" },
  { de: "inicio", a: "miperfil", texto: "Avatar" },
  { de: "mascotas", a: "ficha", texto: "Ver detalles" },
  { de: "ficha", a: "vacunas", texto: "Ver vacunas" },
  { de: "ficha", a: "agendar", texto: "Agendar cita" },
  { de: "ficha", a: "citas", texto: "Ver citas" },
  { de: "servicios", a: "agendar", texto: "Agendar servicio" },
  { de: "agendar", a: "citas", texto: "Confirmar cita" },
  { de: "miperfil", a: "ficha", texto: "Ver perfil" },
];

/** Punto donde la línea que sale del centro de `n` hacia (tx, ty) cruza el borde del rectángulo. */
function borde(n: Nodo, tx: number, ty: number) {
  const cx = n.x + W / 2;
  const cy = n.y + H / 2;
  const dx = tx - cx;
  const dy = ty - cy;
  const t = Math.min(dx === 0 ? Infinity : W / 2 / Math.abs(dx), dy === 0 ? Infinity : H / 2 / Math.abs(dy));
  return { x: cx + dx * t, y: cy + dy * t };
}

const centro = (n: Nodo) => ({ x: n.x + W / 2, y: n.y + H / 2 });

const PANTALLAS: { pantalla: string; entradas: string; salidas: string; lee: string; escribe: string }[] = [
  { pantalla: "Inicio", entradas: "Clic en accesos rápidos", salidas: "Contadores, próximas citas, consejo", lee: "usuario, mascotas, citas, vacunas, servicios", escribe: "—" },
  { pantalla: "Mis mascotas", entradas: "Formulario de mascota, búsqueda", salidas: "Tarjetas de mascotas, toasts", lee: "mascotas", escribe: "mascotas (y citas/vacunas al eliminar)" },
  { pantalla: "Perfil de mascota", entradas: "Edición, nueva foto", salidas: "Datos, próxima cita, historial", lee: "mascotas, citas, vacunas, servicios", escribe: "mascotas" },
  { pantalla: "Agendar cita", entradas: "Mascota, servicio, fecha, hora, motivo", salidas: "Cita Pendiente y aviso", lee: "mascotas, servicios, citas", escribe: "citas" },
  { pantalla: "Mis citas", entradas: "Filtros, cancelar, completar", salidas: "Listas por estado, detalle", lee: "citas, mascotas, servicios", escribe: "citas" },
  { pantalla: "Vacunas", entradas: "Formulario de vacuna", salidas: "Estado de vacunación, historial", lee: "mascotas, vacunas", escribe: "vacunas" },
  { pantalla: "Servicios", entradas: "Ver detalles, agendar", salidas: "Catálogo y detalle", lee: "servicios", escribe: "—" },
  { pantalla: "Mi perfil", entradas: "Datos personales, preferencias", salidas: "Datos guardados, accesos a mascotas", lee: "usuario, mascotas", escribe: "usuario (y reinicio de datos al cerrar sesión)" },
];

const MODULOS: { dato: string; pantallas: string }[] = [
  { dato: "Mascotas", pantallas: "Inicio, Mis mascotas, Perfil de mascota, Agendar cita, Mis citas, Vacunas, Mi perfil" },
  { dato: "Citas", pantallas: "Inicio, Perfil de mascota, Agendar cita, Mis citas" },
  { dato: "Vacunas", pantallas: "Inicio, Perfil de mascota, Vacunas" },
  { dato: "Servicios", pantallas: "Inicio, Servicios, Agendar cita, Mis citas" },
  { dato: "Usuario", pantallas: "Inicio, Mi perfil" },
];

function Diagrama() {
  return (
    <div className="space-y-8">
      <Encabezado
        sobre={<><Workflow className="size-4" /> Documentación</>}
        titulo="Cómo funciona PetCare"
        texto="Las 8 pantallas, las acciones que llevan de una a otra y los datos que comparten desde un único store."
      />

      <section aria-labelledby="titulo-flujo" className="rounded-[2rem] bg-card p-4 shadow-soft sm:p-6">
        <h2 id="titulo-flujo" className="text-xl">
          Flujo de navegación
        </h2>
        <div className="mt-4 overflow-x-auto">
          <svg viewBox="0 0 1000 560" role="img" aria-label="Diagrama de flujo entre las pantallas de PetCare" className="min-w-[760px] w-full">
            <defs>
              <marker id="punta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" className="fill-foreground" />
              </marker>
            </defs>

            {FLECHAS.map((f) => {
              const a = NODOS[f.de];
              const b = NODOS[f.a];
              if (!a || !b) return null;
              const p1 = borde(a, centro(b).x, centro(b).y);
              const p2 = borde(b, centro(a).x, centro(a).y);
              const mx = (p1.x + p2.x) / 2;
              const my = (p1.y + p2.y) / 2;
              const ancho = f.texto.length * 6.6 + 14;
              return (
                <g key={`${f.de}-${f.a}`}>
                  <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} className="stroke-foreground" strokeWidth="2" markerEnd="url(#punta)" />
                  <rect x={mx - ancho / 2} y={my - 11} width={ancho} height="22" rx="11" className="fill-accent" />
                  <text x={mx} y={my + 4} textAnchor="middle" className="fill-foreground" fontSize="11" fontWeight="700">
                    {f.texto}
                  </text>
                </g>
              );
            })}

            {Object.entries(NODOS).map(([clave, n]) => (
              <g key={clave}>
                <rect x={n.x} y={n.y} width={W} height={H} rx="24" className="fill-primary stroke-primary-strong" strokeWidth="2" />
                <text x={n.x + W / 2} y={n.y + 28} textAnchor="middle" className="fill-foreground font-display" fontSize="17" fontWeight="600">
                  {n.titulo}
                </text>
                <text x={n.x + W / 2} y={n.y + 48} textAnchor="middle" className="fill-foreground" fontSize="11" opacity="0.7">
                  {n.ruta}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      <section aria-labelledby="titulo-io" className="rounded-[2rem] bg-card p-4 shadow-soft sm:p-6">
        <h2 id="titulo-io" className="text-xl">
          Entradas y salidas de datos por pantalla
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-border">
                <th className="py-2 pr-3 font-extrabold">Pantalla</th>
                <th className="py-2 pr-3 font-extrabold">Entradas</th>
                <th className="py-2 pr-3 font-extrabold">Salidas</th>
                <th className="py-2 pr-3 font-extrabold">Lee del store</th>
                <th className="py-2 font-extrabold">Escribe en el store</th>
              </tr>
            </thead>
            <tbody>
              {PANTALLAS.map((p) => (
                <tr key={p.pantalla} className="border-b border-border align-top">
                  <td className="py-2 pr-3 font-extrabold">{p.pantalla}</td>
                  <td className="py-2 pr-3">{p.entradas}</td>
                  <td className="py-2 pr-3">{p.salidas}</td>
                  <td className="py-2 pr-3">{p.lee}</td>
                  <td className="py-2">{p.escribe}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="titulo-modulos" className="rounded-[2rem] bg-card p-4 shadow-soft sm:p-6">
        <h2 id="titulo-modulos" className="text-xl">
          Módulos de datos compartidos
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Todas las pantallas usan el mismo store (React Context con localStorage); ninguna guarda su propia copia.</p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {MODULOS.map((m) => (
            <div key={m.dato} className="rounded-3xl bg-secondary/40 p-4">
              <dt className="font-display text-lg font-semibold">{m.dato}</dt>
              <dd className="text-sm">{m.pantallas}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
