import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, ChevronRight, LogOut, Mail, PawPrint, Plus, Save, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Campo, claseCampo, conError } from "@/components/Campo";
import { Confirmar } from "@/components/Confirmar";
import { CargandoLista, Encabezado } from "@/components/EstadoVacio";
import { Foto } from "@/components/Foto";
import { MascotaFormulario } from "@/components/mascotas/MascotaFormulario";
import { SelectorFoto } from "@/components/SelectorFoto";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/store/auth-context";
import { usePetCare } from "@/store/petcare-store";
import { sinErrores, soloDigitos, validarPerfil } from "@/store/validaciones";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Mi perfil · PetCare" },
      { name: "description", content: "Edita tus datos, tus preferencias y accede a los perfiles de tus mascotas." },
      { property: "og:title", content: "Mi perfil · PetCare" },
      { property: "og:description", content: "Edita tus datos, tus preferencias y accede a los perfiles de tus mascotas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MiPerfil,
});

function MiPerfil() {
  const { usuario, mascotas, listo, actualizarUsuario } = usePetCare();
  const auth = useAuth();
  const [form, setForm] = useState({ nombre: usuario.nombre, correo: usuario.correo, telefono: usuario.telefono, foto: usuario.foto });
  const [errores, setErrores] = useState<ReturnType<typeof validarPerfil>>({});
  const [formularioMascota, setFormularioMascota] = useState(false);
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [cerrandoSesion, setCerrandoSesion] = useState(false);

  // Los datos guardados se leen después de montar: se copian al formulario cuando están listos.
  useEffect(() => {
    if (listo) setForm({ nombre: usuario.nombre, correo: usuario.correo, telefono: usuario.telefono, foto: usuario.foto });
  }, [listo, usuario.nombre, usuario.correo, usuario.telefono, usuario.foto]);

  if (!listo) return <CargandoLista />;

  const cambiar = (clave: keyof typeof form, valor: string) => setForm((a) => ({ ...a, [clave]: valor }));

  async function guardar(e: FormEvent) {
    e.preventDefault();
    const encontrados = validarPerfil(form);
    setErrores(encontrados);
    if (!sinErrores(encontrados)) {
      toast.error("Revisa los campos marcados.");
      return;
    }
    setGuardando(true);
    try {
      await actualizarUsuario({ nombre: form.nombre.trim(), telefono: soloDigitos(form.telefono), foto: form.foto });
      toast.success("Tus datos se guardaron.");
    } catch (error) {
      toast.error("No se pudieron guardar tus datos.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarPreferencia(clave: "notificaciones" | "recordatorios", valor: boolean) {
    try {
      await actualizarUsuario({ preferencias: { ...usuario.preferencias, [clave]: valor } });
      toast.success(valor ? "Preferencia activada." : "Preferencia desactivada.");
    } catch (error) {
      toast.error("No se pudo guardar la preferencia.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    }
  }

  async function cerrarSesion() {
    setCerrandoSesion(true);
    try {
      await auth.cerrarSesion();
      setConfirmarSalida(false);
      toast.success("Sesión cerrada correctamente.");
    } catch (error) {
      toast.error("No se pudo cerrar la sesión.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    } finally {
      setCerrandoSesion(false);
    }
  }

  return (
    <div className="space-y-6">
      <Encabezado sobre={<><UserRound className="size-4" /> Tu cuenta</>} titulo="Mi perfil" texto="Administra tu información personal y tus preferencias." />

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={guardar} noValidate className="space-y-4 rounded-[2rem] bg-card p-5 shadow-soft sm:p-6">
          <h2 className="flex items-center gap-2 text-xl">
            <UserRound className="size-5" /> Información personal
          </h2>
          <div className="flex items-center gap-4">
            <Foto src={form.foto} alt="Tu foto" className="size-20 rounded-full border-2 border-primary" />
            <p className="text-sm text-muted-foreground">Cambia tu foto con un enlace o subiendo una imagen.</p>
          </div>
          <SelectorFoto valor={form.foto} onCambio={(f) => cambiar("foto", f)} />
          <Campo id="perfil-nombre" etiqueta="Nombre completo" error={errores.nombre}>
            <input id="perfil-nombre" className={claseCampo} value={form.nombre} onChange={(e) => cambiar("nombre", e.target.value)} autoComplete="name" {...conError("perfil-nombre", errores.nombre)} />
          </Campo>
          <Campo id="perfil-correo" etiqueta="Correo electrónico" error={errores.correo}>
            <input id="perfil-correo" type="email" className={claseCampo} value={form.correo} readOnly autoComplete="email" {...conError("perfil-correo", errores.correo)} />
          </Campo>
          <Campo id="perfil-telefono" etiqueta="Teléfono" ayuda="10 dígitos" error={errores.telefono}>
            <input id="perfil-telefono" type="tel" inputMode="numeric" className={claseCampo} value={form.telefono} onChange={(e) => cambiar("telefono", e.target.value)} autoComplete="tel" {...conError("perfil-telefono", errores.telefono)} />
          </Campo>
          <Button type="submit" disabled={guardando}>
            <Save /> {guardando ? "Guardando…" : "Guardar cambios"}
          </Button>
        </form>

        <div className="space-y-6">
          <section className="rounded-[2rem] bg-card p-5 shadow-soft sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl">
                <PawPrint className="size-5" /> Mis mascotas
              </h2>
              <Button size="sm" onClick={() => setFormularioMascota(true)}>
                <Plus /> Agregar mascota
              </Button>
            </div>
            {mascotas.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">Aún no tienes mascotas registradas.</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {mascotas.map((m) => (
                  <li key={m.id}>
                    <Link to="/mascotas/$id" params={{ id: m.id }} className="flex items-center gap-3 rounded-3xl p-2 transition-colors hover:bg-muted">
                      <Foto src={m.foto} alt="" className="size-14 rounded-full" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-extrabold">{m.nombre}</span>
                        <span className="block truncate text-sm text-muted-foreground">{m.raza}</span>
                      </span>
                      <span className="flex items-center text-sm font-bold">
                        Ver perfil <ChevronRight className="size-4" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[2rem] bg-card p-5 shadow-soft sm:p-6">
            <h2 className="text-xl">Preferencias</h2>
            <ul className="mt-4 space-y-4">
              <li className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Bell className="mt-0.5 size-5 shrink-0" />
                  <div>
                    <p id="pref-notif" className="font-extrabold">Notificaciones</p>
                    <p className="text-sm text-muted-foreground">Recordatorios de tus citas y vacunas.</p>
                  </div>
                </div>
                <Switch aria-labelledby="pref-notif" checked={usuario.preferencias.notificaciones} onCheckedChange={(v) => cambiarPreferencia("notificaciones", v)} />
              </li>
              <li className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-5 shrink-0" />
                  <div>
                    <p id="pref-correo" className="font-extrabold">Recordatorios por correo</p>
                    <p className="text-sm text-muted-foreground">Recibe avisos en tu correo electrónico.</p>
                  </div>
                </div>
                <Switch aria-labelledby="pref-correo" checked={usuario.preferencias.recordatorios} onCheckedChange={(v) => cambiarPreferencia("recordatorios", v)} />
              </li>
            </ul>
          </section>

          <Button variant="outline" className="w-full" onClick={() => setConfirmarSalida(true)} disabled={cerrandoSesion}>
            <LogOut /> Cerrar sesión
          </Button>
        </div>
      </div>

      <MascotaFormulario abierto={formularioMascota} onCerrar={() => setFormularioMascota(false)} />

      <Confirmar
        abierto={confirmarSalida}
        onCerrar={() => setConfirmarSalida(false)}
        titulo="¿Cerrar sesión?"
        descripcion="Se cerrará tu sesión de Google. Tus mascotas, citas y vacunas seguirán guardadas en tu cuenta."
        confirmar={cerrandoSesion ? "Cerrando sesión…" : "Sí, cerrar sesión"}
        volver="No, quedarme"
        onConfirmar={() => void cerrarSesion()}
      />
    </div>
  );
}
