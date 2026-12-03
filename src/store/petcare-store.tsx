import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { getSupabaseClient } from "@/lib/supabase";

import { useAuth } from "./auth-context";
import type { Cita, DatosPetCare, Mascota, Servicio, Usuario, Vacuna } from "./types";

interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string;
  phone: string;
  preferences: Usuario["preferencias"];
}

interface PetRow {
  id: string;
  user_id: string;
  name: string;
  species: string;
  breed: string;
  birth_date: string;
  sex: string;
  weight: number;
  photo_url: string;
  notes: string;
}

interface ServiceRow {
  id: string;
  name: string;
  description: string;
  long_description: string;
  includes: string[];
  price: number;
  price_max: number | null;
  image_url: string;
}

interface AppointmentRow {
  id: string;
  pet_id: string;
  service_id: string;
  appointment_date: string;
  appointment_time: string;
  reason: string;
  status: Cita["estado"];
}

interface VaccineRow {
  id: string;
  pet_id: string;
  vaccine_name: string;
  application_date: string | null;
  next_dose_date: string | null;
  veterinarian: string;
  notes: string;
}

interface PetCareStore extends DatosPetCare {
  servicios: Servicio[];
  listo: boolean;
  error: string | null;
  agregarMascota: (m: Omit<Mascota, "id" | "usuarioId">) => Promise<Mascota>;
  actualizarMascota: (id: string, cambios: Partial<Omit<Mascota, "id" | "usuarioId">>) => Promise<void>;
  eliminarMascota: (id: string) => Promise<void>;
  agregarCita: (c: Omit<Cita, "id">) => Promise<Cita>;
  actualizarCita: (id: string, cambios: Partial<Omit<Cita, "id">>) => Promise<void>;
  agregarVacuna: (v: Omit<Vacuna, "id">) => Promise<Vacuna>;
  actualizarVacuna: (id: string, cambios: Partial<Omit<Vacuna, "id">>) => Promise<void>;
  eliminarVacuna: (id: string) => Promise<void>;
  actualizarUsuario: (cambios: Partial<Omit<Usuario, "id" | "correo">>) => Promise<void>;
}

const Contexto = createContext<PetCareStore | null>(null);

const DATOS_VACIOS: DatosPetCare = {
  usuario: {
    id: "",
    nombre: "",
    correo: "",
    telefono: "",
    foto: "",
    preferencias: { notificaciones: true, recordatorios: true },
  },
  mascotas: [],
  citas: [],
  vacunas: [],
};

function requireSupabase() {
  const client = getSupabaseClient();
  if (!client) throw new Error("Supabase no está configurado. Agrega la URL y la clave pública del proyecto.");
  return client;
}

function mapProfile(row: ProfileRow): Usuario {
  return {
    id: row.id,
    nombre: row.full_name ?? "",
    correo: row.email ?? "",
    telefono: row.phone ?? "",
    foto: row.avatar_url ?? "",
    preferencias: row.preferences ?? { notificaciones: true, recordatorios: true },
  };
}

function mapPet(row: PetRow): Mascota {
  return {
    id: row.id,
    usuarioId: row.user_id,
    nombre: row.name,
    especie: row.species,
    raza: row.breed,
    fechaNacimiento: row.birth_date,
    sexo: row.sex === "Hembra" ? "Hembra" : "Macho",
    peso: Number(row.weight),
    foto: row.photo_url ?? "",
    notas: row.notes ?? "",
  };
}

function mapService(row: ServiceRow): Servicio {
  return {
    id: row.id,
    nombre: row.name,
    descripcion: row.description,
    descripcionLarga: row.long_description,
    incluye: row.includes ?? [],
    precio: Number(row.price),
    ...(row.price_max === null ? {} : { precioMax: Number(row.price_max) }),
    imagen: row.image_url,
  };
}

function mapAppointment(row: AppointmentRow): Cita {
  return {
    id: row.id,
    mascotaId: row.pet_id,
    servicioId: row.service_id,
    fecha: row.appointment_date,
    hora: row.appointment_time.slice(0, 5),
    motivo: row.reason ?? "",
    estado: row.status,
  };
}

function mapVaccine(row: VaccineRow): Vacuna {
  const estado = row.application_date ? "Aplicada" : row.next_dose_date ? "Próxima" : "Pendiente";
  return {
    id: row.id,
    mascotaId: row.pet_id,
    nombre: row.vaccine_name,
    fechaAplicacion: row.application_date,
    proximaFecha: row.next_dose_date,
    veterinario: row.veterinarian ?? "",
    observaciones: row.notes ?? "",
    estado,
  };
}

async function guardarFoto(foto: string, userId: string): Promise<string> {
  if (!foto.startsWith("data:")) return foto;
  const response = await fetch(foto);
  const blob = await response.blob();
  const contentType = blob.type || "image/jpeg";
  const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  const { data, error } = await requireSupabase().storage.from("pet-photos").upload(path, blob, {
    contentType,
    upsert: false,
  });
  if (error) throw error;
  return requireSupabase().storage.from("pet-photos").getPublicUrl(data.path).data.publicUrl;
}

export function PetCareProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [datos, setDatos] = useState<DatosPetCare>(DATOS_VACIOS);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [listo, setListo] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    if (!user) {
      setDatos(DATOS_VACIOS);
      setServicios([]);
      setErrorCarga(null);
      setListo(true);
      return () => {
        activo = false;
      };
    }

    setListo(false);
    setErrorCarga(null);
    async function cargar() {
      try {
        const supabase = requireSupabase();
        const [profileResult, petsResult, appointmentsResult, vaccinesResult, servicesResult] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("pets").select("*").order("created_at", { ascending: true }),
          supabase.from("appointments").select("*").order("appointment_date", { ascending: true }),
          supabase.from("vaccines").select("*").order("created_at", { ascending: false }),
          supabase.from("services").select("*").eq("active", true).order("name", { ascending: true }),
        ]);
        for (const result of [profileResult, petsResult, appointmentsResult, vaccinesResult, servicesResult]) {
          if (result.error) throw result.error;
        }

        let profile = profileResult.data as ProfileRow | null;
        if (!profile) {
          const metadata = user.user_metadata;
          const { data, error } = await supabase
            .from("profiles")
            .upsert(
              {
                id: user.id,
                full_name: String(metadata.full_name ?? metadata.name ?? ""),
                email: user.email ?? "",
                avatar_url: String(metadata.avatar_url ?? metadata.picture ?? ""),
              },
              { onConflict: "id" },
            )
            .select("*")
            .single();
          if (error) throw error;
          profile = data as ProfileRow;
        }

        if (!activo) return;
        setDatos({
          usuario: mapProfile(profile),
          mascotas: (petsResult.data as PetRow[]).map(mapPet),
          citas: (appointmentsResult.data as AppointmentRow[]).map(mapAppointment),
          vacunas: (vaccinesResult.data as VaccineRow[]).map(mapVaccine),
        });
        setServicios((servicesResult.data as ServiceRow[]).map(mapService));
      } catch (err) {
        if (!activo) return;
        setErrorCarga(err instanceof Error ? err.message : "No se pudo cargar la información de PetCare.");
      } finally {
        if (activo) setListo(true);
      }
    }
    void cargar();

    return () => {
      activo = false;
    };
  }, [user?.id]);

  const requireUser = useCallback(() => {
    if (!user) throw new Error("Inicia sesión para guardar información.");
    return user;
  }, [user]);

  const agregarMascota = useCallback<PetCareStore["agregarMascota"]>(
    async (mascota) => {
      const currentUser = requireUser();
      const foto = await guardarFoto(mascota.foto, currentUser.id);
      const { data, error } = await requireSupabase()
        .from("pets")
        .insert({
          user_id: currentUser.id,
          name: mascota.nombre.trim(),
          species: mascota.especie,
          breed: mascota.raza.trim(),
          birth_date: mascota.fechaNacimiento,
          sex: mascota.sexo,
          weight: mascota.peso,
          photo_url: foto,
          notes: mascota.notas.trim(),
        })
        .select("*")
        .single();
      if (error) throw error;
      const creada = mapPet(data as PetRow);
      setDatos((actual) => ({ ...actual, mascotas: [...actual.mascotas, creada] }));
      setErrorCarga(null);
      return creada;
    },
    [requireUser],
  );

  const actualizarMascota = useCallback<PetCareStore["actualizarMascota"]>(
    async (id, cambios) => {
      const currentUser = requireUser();
      const update: Record<string, unknown> = {};
      if (cambios.nombre !== undefined) update.name = cambios.nombre.trim();
      if (cambios.especie !== undefined) update.species = cambios.especie;
      if (cambios.raza !== undefined) update.breed = cambios.raza.trim();
      if (cambios.fechaNacimiento !== undefined) update.birth_date = cambios.fechaNacimiento;
      if (cambios.sexo !== undefined) update.sex = cambios.sexo;
      if (cambios.peso !== undefined) update.weight = cambios.peso;
      if (cambios.foto !== undefined) update.photo_url = await guardarFoto(cambios.foto, currentUser.id);
      if (cambios.notas !== undefined) update.notes = cambios.notas.trim();

      const { data, error } = await requireSupabase().from("pets").update(update).eq("id", id).select("*").single();
      if (error) throw error;
      const actualizada = mapPet(data as PetRow);
      setDatos((actual) => ({ ...actual, mascotas: actual.mascotas.map((m) => (m.id === id ? actualizada : m)) }));
      setErrorCarga(null);
    },
    [requireUser],
  );

  const eliminarMascota = useCallback<PetCareStore["eliminarMascota"]>(
    async (id) => {
      requireUser();
      const { error } = await requireSupabase().from("pets").delete().eq("id", id).select("id").single();
      if (error) throw error;
      setDatos((actual) => ({
        ...actual,
        mascotas: actual.mascotas.filter((m) => m.id !== id),
        citas: actual.citas.filter((c) => c.mascotaId !== id),
        vacunas: actual.vacunas.filter((v) => v.mascotaId !== id),
      }));
      setErrorCarga(null);
    },
    [requireUser],
  );

  const agregarCita = useCallback<PetCareStore["agregarCita"]>(
    async (cita) => {
      const currentUser = requireUser();
      const { data, error } = await requireSupabase()
        .from("appointments")
        .insert({
          user_id: currentUser.id,
          pet_id: cita.mascotaId,
          service_id: cita.servicioId,
          appointment_date: cita.fecha,
          appointment_time: cita.hora,
          reason: cita.motivo.trim(),
          status: cita.estado,
        })
        .select("*")
        .single();
      if (error) throw error;
      const creada = mapAppointment(data as AppointmentRow);
      setDatos((actual) => ({ ...actual, citas: [...actual.citas, creada] }));
      setErrorCarga(null);
      return creada;
    },
    [requireUser],
  );

  const actualizarCita = useCallback<PetCareStore["actualizarCita"]>(
    async (id, cambios) => {
      requireUser();
      const update: Record<string, unknown> = {};
      if (cambios.mascotaId !== undefined) update.pet_id = cambios.mascotaId;
      if (cambios.servicioId !== undefined) update.service_id = cambios.servicioId;
      if (cambios.fecha !== undefined) update.appointment_date = cambios.fecha;
      if (cambios.hora !== undefined) update.appointment_time = cambios.hora;
      if (cambios.motivo !== undefined) update.reason = cambios.motivo.trim();
      if (cambios.estado !== undefined) update.status = cambios.estado;
      const { data, error } = await requireSupabase().from("appointments").update(update).eq("id", id).select("*").single();
      if (error) throw error;
      const actualizada = mapAppointment(data as AppointmentRow);
      setDatos((actual) => ({ ...actual, citas: actual.citas.map((c) => (c.id === id ? actualizada : c)) }));
      setErrorCarga(null);
    },
    [requireUser],
  );

  const agregarVacuna = useCallback<PetCareStore["agregarVacuna"]>(
    async (vacuna) => {
      const currentUser = requireUser();
      const { data, error } = await requireSupabase()
        .from("vaccines")
        .insert({
          user_id: currentUser.id,
          pet_id: vacuna.mascotaId,
          vaccine_name: vacuna.nombre.trim(),
          application_date: vacuna.fechaAplicacion,
          next_dose_date: vacuna.proximaFecha,
          notes: vacuna.observaciones.trim(),
          veterinarian: vacuna.veterinario.trim(),
        })
        .select("*")
        .single();
      if (error) throw error;
      const creada = mapVaccine(data as VaccineRow);
      setDatos((actual) => ({ ...actual, vacunas: [...actual.vacunas, creada] }));
      setErrorCarga(null);
      return creada;
    },
    [requireUser],
  );

  const actualizarVacuna = useCallback<PetCareStore["actualizarVacuna"]>(
    async (id, cambios) => {
      requireUser();
      const update: Record<string, unknown> = {};
      if (cambios.mascotaId !== undefined) update.pet_id = cambios.mascotaId;
      if (cambios.nombre !== undefined) update.vaccine_name = cambios.nombre.trim();
      if (cambios.fechaAplicacion !== undefined) update.application_date = cambios.fechaAplicacion;
      if (cambios.proximaFecha !== undefined) update.next_dose_date = cambios.proximaFecha;
      if (cambios.observaciones !== undefined) update.notes = cambios.observaciones.trim();
      if (cambios.veterinario !== undefined) update.veterinarian = cambios.veterinario.trim();
      const { data, error } = await requireSupabase().from("vaccines").update(update).eq("id", id).select("*").single();
      if (error) throw error;
      const actualizada = mapVaccine(data as VaccineRow);
      setDatos((actual) => ({ ...actual, vacunas: actual.vacunas.map((v) => (v.id === id ? actualizada : v)) }));
      setErrorCarga(null);
    },
    [requireUser],
  );

  const eliminarVacuna = useCallback<PetCareStore["eliminarVacuna"]>(
    async (id) => {
      requireUser();
      const { error } = await requireSupabase().from("vaccines").delete().eq("id", id).select("id").single();
      if (error) throw error;
      setDatos((actual) => ({ ...actual, vacunas: actual.vacunas.filter((v) => v.id !== id) }));
      setErrorCarga(null);
    },
    [requireUser],
  );

  const actualizarUsuario = useCallback<PetCareStore["actualizarUsuario"]>(
    async (cambios) => {
      const currentUser = requireUser();
      const foto = cambios.foto === undefined ? datos.usuario.foto : await guardarFoto(cambios.foto, currentUser.id);
      const update = {
        full_name: cambios.nombre ?? datos.usuario.nombre,
        phone: cambios.telefono ?? datos.usuario.telefono,
        avatar_url: foto,
        preferences: cambios.preferencias ?? datos.usuario.preferencias,
      };
      const { data, error } = await requireSupabase().from("profiles").update(update).eq("id", currentUser.id).select("*").single();
      if (error) throw error;
      setDatos((actual) => ({ ...actual, usuario: mapProfile(data as ProfileRow) }));
      setErrorCarga(null);
    },
    [datos.usuario.foto, datos.usuario.nombre, datos.usuario.preferencias, datos.usuario.telefono, requireUser],
  );

  const valor = useMemo<PetCareStore>(
    () => ({
      ...datos,
      servicios,
      listo,
      error: errorCarga,
      agregarMascota,
      actualizarMascota,
      eliminarMascota,
      agregarCita,
      actualizarCita,
      agregarVacuna,
      actualizarVacuna,
      eliminarVacuna,
      actualizarUsuario,
    }),
    [
      datos,
      servicios,
      listo,
      errorCarga,
      agregarMascota,
      actualizarMascota,
      eliminarMascota,
      agregarCita,
      actualizarCita,
      agregarVacuna,
      actualizarVacuna,
      eliminarVacuna,
      actualizarUsuario,
    ],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function usePetCare(): PetCareStore {
  const store = useContext(Contexto);
  if (!store) throw new Error("usePetCare debe usarse dentro de <PetCareProvider>");
  return store;
}
