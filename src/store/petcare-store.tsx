import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { DATOS_INICIALES, SERVICIOS } from "./seed";
import type { Cita, DatosPetCare, Mascota, Servicio, Usuario, Vacuna } from "./types";

const CLAVE = "petcare-datos-v1";

interface PetCareStore extends DatosPetCare {
  servicios: Servicio[];
  /** true cuando ya se leyeron los datos guardados en este navegador. */
  listo: boolean;
  agregarMascota: (m: Omit<Mascota, "id" | "usuarioId">) => Mascota;
  actualizarMascota: (id: string, cambios: Partial<Omit<Mascota, "id">>) => void;
  eliminarMascota: (id: string) => void;
  agregarCita: (c: Omit<Cita, "id">) => Cita;
  actualizarCita: (id: string, cambios: Partial<Omit<Cita, "id">>) => void;
  agregarVacuna: (v: Omit<Vacuna, "id">) => Vacuna;
  actualizarVacuna: (id: string, cambios: Partial<Omit<Vacuna, "id">>) => void;
  eliminarVacuna: (id: string) => void;
  actualizarUsuario: (cambios: Partial<Omit<Usuario, "id">>) => void;
  restablecerDatos: () => void;
}

const Contexto = createContext<PetCareStore | null>(null);

const nuevoId = (prefijo: string) => `${prefijo}-${crypto.randomUUID().slice(0, 8)}`;

function leerGuardado(): DatosPetCare | null {
  try {
    const texto = window.localStorage.getItem(CLAVE);
    if (!texto) return null;
    const datos = JSON.parse(texto) as Partial<DatosPetCare>;
    if (!datos.usuario || !Array.isArray(datos.mascotas) || !Array.isArray(datos.citas) || !Array.isArray(datos.vacunas)) {
      return null;
    }
    return { usuario: datos.usuario, mascotas: datos.mascotas, citas: datos.citas, vacunas: datos.vacunas };
  } catch {
    return null;
  }
}

export function PetCareProvider({ children }: { children: ReactNode }) {
  const [datos, setDatos] = useState<DatosPetCare>(DATOS_INICIALES);
  const [listo, setListo] = useState(false);

  // El servidor no tiene localStorage: se lee después de montar para que coincida el primer render.
  useEffect(() => {
    const guardado = leerGuardado();
    if (guardado) setDatos(guardado);
    setListo(true);
  }, []);

  useEffect(() => {
    if (!listo) return;
    try {
      window.localStorage.setItem(CLAVE, JSON.stringify(datos));
    } catch {
      // Almacenamiento lleno o bloqueado: la app sigue funcionando en memoria.
    }
  }, [datos, listo]);

  const agregarMascota = useCallback<PetCareStore["agregarMascota"]>(
    (m) => {
      const creada: Mascota = { ...m, id: nuevoId("pet"), usuarioId: datos.usuario.id };
      setDatos((d) => ({ ...d, mascotas: [...d.mascotas, creada] }));
      return creada;
    },
    [datos.usuario.id],
  );

  const actualizarMascota = useCallback<PetCareStore["actualizarMascota"]>((id, cambios) => {
    setDatos((d) => ({ ...d, mascotas: d.mascotas.map((m) => (m.id === id ? { ...m, ...cambios } : m)) }));
  }, []);

  const eliminarMascota = useCallback<PetCareStore["eliminarMascota"]>((id) => {
    setDatos((d) => ({
      ...d,
      mascotas: d.mascotas.filter((m) => m.id !== id),
      citas: d.citas.filter((c) => c.mascotaId !== id),
      vacunas: d.vacunas.filter((v) => v.mascotaId !== id),
    }));
  }, []);

  const agregarCita = useCallback<PetCareStore["agregarCita"]>((c) => {
    const creada: Cita = { ...c, id: nuevoId("cita") };
    setDatos((d) => ({ ...d, citas: [...d.citas, creada] }));
    return creada;
  }, []);

  const actualizarCita = useCallback<PetCareStore["actualizarCita"]>((id, cambios) => {
    setDatos((d) => ({ ...d, citas: d.citas.map((c) => (c.id === id ? { ...c, ...cambios } : c)) }));
  }, []);

  const agregarVacuna = useCallback<PetCareStore["agregarVacuna"]>((v) => {
    const creada: Vacuna = { ...v, id: nuevoId("vac") };
    setDatos((d) => ({ ...d, vacunas: [...d.vacunas, creada] }));
    return creada;
  }, []);

  const actualizarVacuna = useCallback<PetCareStore["actualizarVacuna"]>((id, cambios) => {
    setDatos((d) => ({ ...d, vacunas: d.vacunas.map((v) => (v.id === id ? { ...v, ...cambios } : v)) }));
  }, []);

  const eliminarVacuna = useCallback<PetCareStore["eliminarVacuna"]>((id) => {
    setDatos((d) => ({ ...d, vacunas: d.vacunas.filter((v) => v.id !== id) }));
  }, []);

  const actualizarUsuario = useCallback<PetCareStore["actualizarUsuario"]>((cambios) => {
    setDatos((d) => ({ ...d, usuario: { ...d.usuario, ...cambios } }));
  }, []);

  const restablecerDatos = useCallback(() => setDatos(DATOS_INICIALES), []);

  const valor = useMemo<PetCareStore>(
    () => ({
      ...datos,
      servicios: SERVICIOS,
      listo,
      agregarMascota,
      actualizarMascota,
      eliminarMascota,
      agregarCita,
      actualizarCita,
      agregarVacuna,
      actualizarVacuna,
      eliminarVacuna,
      actualizarUsuario,
      restablecerDatos,
    }),
    [datos, listo, agregarMascota, actualizarMascota, eliminarMascota, agregarCita, actualizarCita, agregarVacuna, actualizarVacuna, eliminarVacuna, actualizarUsuario, restablecerDatos],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function usePetCare(): PetCareStore {
  const store = useContext(Contexto);
  if (!store) throw new Error("usePetCare debe usarse dentro de <PetCareProvider>");
  return store;
}
