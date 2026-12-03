import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PawPrint } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { getSupabaseClient, missingSupabaseVariables } from "@/lib/supabase";
import { useAuth } from "@/store/auth-context";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { next?: string } => ({
    ...(typeof search["next"] === "string" ? { next: search["next"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Iniciar sesión · PetCare" },
      { name: "description", content: "Inicia sesión en PetCare con tu cuenta de Google." },
    ],
  }),
  component: IniciarSesion,
});

function destinoSeguro(destino: string | undefined): string {
  if (!destino || !destino.startsWith("/") || destino.startsWith("//") || destino.startsWith("/login")) return "/";
  return destino;
}

function IniciarSesion() {
  const { next } = Route.useSearch();
  const auth = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [entrando, setEntrando] = useState(false);
  const redirigido = useRef(false);
  const destino = destinoSeguro(next);
  const faltantes = missingSupabaseVariables();

  useEffect(() => {
    if (!auth.loading && auth.user && !redirigido.current) {
      redirigido.current = true;
      toast.success("Sesión iniciada correctamente.");
      void navigate({ to: destino as never });
    }
  }, [auth.loading, auth.user, destino, navigate]);

  async function continuarConGoogle() {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError(`Configura ${faltantes.join(" y ")} en los Secrets del proyecto.`);
      return;
    }

    setEntrando(true);
    setError("");
    const redirectTo = `${window.location.origin}/login?next=${encodeURIComponent(destino)}`;
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (authError) {
      setError(authError.message);
      toast.error("No se pudo iniciar sesión con Google.");
      setEntrando(false);
    }
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-[2rem] bg-card p-7 text-center shadow-soft sm:p-9">
        <span className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-primary">
          <PawPrint className="size-8" />
        </span>
        <p className="mt-5 text-sm font-extrabold text-muted-foreground">Tu espacio veterinario</p>
        <h1 className="mt-1 text-3xl">Bienvenido a PetCare</h1>
        <p className="mt-3 text-muted-foreground">Inicia sesión para organizar las citas, vacunas y cuidados de tus mascotas.</p>

        {auth.loading ? (
          <p role="status" className="mt-6 text-sm font-bold text-muted-foreground">Comprobando tu sesión…</p>
        ) : auth.user ? null : (
          <Button className="mt-6 h-12 w-full rounded-full bg-white text-slate-800 shadow-sm hover:bg-slate-50" onClick={() => void continuarConGoogle()} disabled={entrando || !auth.configured}>
            <GoogleMark />
            {entrando ? "Conectando con Google…" : "Continuar con Google"}
          </Button>
        )}

        {faltantes.length > 0 ? (
          <p role="status" className="mt-4 rounded-2xl bg-accent p-3 text-left text-sm">
            Para habilitar el acceso, configura las variables {faltantes.join(" y ")} en Secrets y ejecuta la migración de Supabase.
          </p>
        ) : null}
        {auth.configurationError ? <p role="alert" className="mt-4 rounded-2xl bg-destructive/10 p-3 text-left text-sm text-destructive">{auth.configurationError}</p> : null}
        {error ? <p role="alert" className="mt-4 rounded-2xl bg-destructive/10 p-3 text-left text-sm text-destructive">{error}</p> : null}
      </section>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.75 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.28-1.93-6.15-4.53H2.16v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.85 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.16a11 11 0 0 0 0 9.9l3.69-2.84Z" />
      <path fill="#EA4335" d="M12 5.36c1.62 0 3.07.56 4.21 1.64l3.15-3.15C17.45 2.02 14.97 1 12 1a11 11 0 0 0-9.84 6.05l3.69 2.84c.87-2.6 3.29-4.53 6.15-4.53Z" />
    </svg>
  );
}
