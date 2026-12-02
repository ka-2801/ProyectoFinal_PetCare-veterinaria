import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { usePetCare } from "@/store/petcare-store";

const normalizar = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function Buscador() {
  const { mascotas, servicios } = usePetCare();
  const [texto, setTexto] = useState("");
  const [abierto, setAbierto] = useState(false);

  const q = normalizar(texto.trim());
  const mascotasHalladas = q ? mascotas.filter((m) => normalizar(`${m.nombre} ${m.especie} ${m.raza}`).includes(q)) : [];
  const serviciosHallados = q ? servicios.filter((s) => normalizar(`${s.nombre} ${s.descripcion}`).includes(q)) : [];
  const sinResultados = mascotasHalladas.length + serviciosHallados.length === 0;
  const cerrar = () => {
    setAbierto(false);
    setTexto("");
  };

  return (
    <div
      className="relative min-w-0 flex-1 lg:max-w-md"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setAbierto(false);
      }}
    >
      <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setAbierto(true);
        }}
        onFocus={() => setAbierto(true)}
        placeholder="Buscar mascotas o servicios"
        aria-label="Buscar mascotas o servicios"
        className="h-11 w-full rounded-full border-2 border-border bg-card pl-11 pr-4 text-sm font-semibold outline-hidden placeholder:font-normal placeholder:text-muted-foreground focus:border-primary-strong"
      />
      {abierto && q ? (
        <div className="absolute inset-x-0 top-full z-40 mt-2 rounded-3xl border border-border bg-card p-2 shadow-lift">
          {sinResultados ? (
            <p className="px-3 py-3 text-sm text-muted-foreground">No encontramos nada con “{texto.trim()}”.</p>
          ) : null}
          {mascotasHalladas.map((m) => (
            <Link
              key={m.id}
              to="/mascotas/$id"
              params={{ id: m.id }}
              onClick={cerrar}
              className="flex items-center gap-3 rounded-2xl px-3 py-2 hover:bg-muted"
            >
              <img src={m.foto} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-extrabold">{m.nombre}</span>
                <span className="block truncate text-xs text-muted-foreground">Mascota · {m.raza}</span>
              </span>
            </Link>
          ))}
          {serviciosHallados.map((s) => (
            <Link key={s.id} to="/servicios" onClick={cerrar} className="flex items-center gap-3 rounded-2xl px-3 py-2 hover:bg-muted">
              <img src={s.imagen} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-extrabold">{s.nombre}</span>
                <span className="block truncate text-xs text-muted-foreground">Servicio</span>
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
