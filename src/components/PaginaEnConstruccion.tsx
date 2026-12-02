import { Link } from "@tanstack/react-router";
import { PawPrint } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

export function PaginaEnConstruccion({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <section className="mx-auto max-w-xl rounded-[2rem] bg-card p-8 text-center shadow-soft sm:p-12">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent">
        <PawPrint className="size-8" />
      </div>
      <h1 className="mt-5 text-3xl">{titulo}</h1>
      <p className="mt-2 text-muted-foreground">Esta sección estará lista en el siguiente paso.</p>
      {children ? <div className="mt-5">{children}</div> : null}
      <Button asChild className="mt-6">
        <Link to="/">Volver al inicio</Link>
      </Button>
    </section>
  );
}
