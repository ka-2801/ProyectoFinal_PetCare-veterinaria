import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/store/auth-context";
import { usePetCare } from "@/store/petcare-store";

import { Buscador } from "./Buscador";
import { Logo } from "./Logo";
import { PettyBott } from "../PettyBott";
import { MENU } from "./navegacion";
import { PieDePagina } from "./PieDePagina";

export function AppLayout({ children }: { children: ReactNode }) {
  const { usuario, listo, error } = usePetCare();
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const esLogin = location.pathname === "/login";
  const destino = `${location.pathname}${location.searchStr}`;

  useEffect(() => {
    if (!esLogin && !auth.loading && !auth.user) {
      void navigate({ to: "/login", search: { next: destino } });
    }
  }, [auth.loading, auth.user, destino, esLogin, navigate]);

  if (esLogin) return <div className="min-h-screen bg-background">{children}</div>;

  if (auth.loading || !auth.user || !listo) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <p role="status" className="rounded-3xl bg-card px-6 py-4 font-bold shadow-soft">
          {auth.loading ? "Comprobando tu sesión…" : "Cargando tu información…"}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Menú lateral (escritorio) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-card px-4 py-6 lg:flex">
        <div className="px-2">
          <Logo />
        </div>
        <nav aria-label="Menú principal" className="mt-8 flex flex-col gap-1.5">
          {MENU.map(({ to, etiqueta, icono: Icono }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex items-center gap-3 rounded-full px-4 py-3 text-[15px] font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              activeProps={{ className: "bg-primary !text-foreground shadow-soft hover:bg-primary" }}
            >
              <Icono className="size-5 shrink-0" />
              {etiqueta}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-3xl bg-accent p-4 text-sm">
          <p className="font-display text-base font-semibold">¿Necesitas ayuda?</p>
          <p className="mt-1 text-foreground/80">Agenda una consulta y resolvemos tus dudas.</p>
        </div>
      </aside>

      <div className="lg:pl-64">
        {/* Barra superior */}
        <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="lg:hidden">
              <Link to="/" aria-label="PetCare, ir al inicio" className="flex size-10 items-center justify-center rounded-2xl bg-primary shadow-soft">
                <img src="/favicon.svg" alt="" width={40} height={40} className="size-10 rounded-2xl" />
              </Link>
            </div>
            <Buscador />
            <Link to="/perfil" className="ml-auto flex shrink-0 items-center gap-3 rounded-full p-1 hover:bg-muted sm:pr-4" aria-label="Mi perfil">
              <img src={usuario.foto || "/favicon.svg"} alt="" width={40} height={40} className="size-10 rounded-full border-2 border-primary object-cover" />
              <span className="hidden text-sm font-extrabold sm:block">{usuario.nombre}</span>
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-10">
          {error ? <p role="alert" className="mb-5 rounded-2xl bg-destructive/10 p-4 text-sm font-bold text-destructive">No se pudo cargar o guardar la información: {error}</p> : null}
          <main>{children}</main>
          <PieDePagina />
        </div>
      </div>

      {/* Barra inferior (móvil) */}
      <nav aria-label="Menú inferior" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {MENU.filter((m) => m.movil).map(({ to, corta, icono: Icono }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="group flex flex-col items-center gap-1 py-2 text-xs font-bold text-muted-foreground"
              activeProps={{ className: "!text-foreground", "data-activo": "true" }}
            >
              <span className="flex h-8 w-14 items-center justify-center rounded-full transition-colors group-data-[activo=true]:bg-primary">
                <Icono className="size-5" />
              </span>
              {corta}
            </Link>
          ))}
        </div>
      </nav>

      <PettyBott />
    </div>
  );
}
