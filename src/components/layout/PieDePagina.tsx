import { Link } from "@tanstack/react-router";
import { PawPrint } from "lucide-react";

import { MiniCalendario } from "./MiniCalendario";

export function PieDePagina() {
  return (
    <footer className="mt-12 rounded-[2rem] bg-secondary/40 p-6 sm:p-8">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div className="min-w-0 space-y-3 text-sm">
          <p className="flex items-start gap-2 font-display text-lg font-semibold leading-snug">
            <PawPrint className="mt-1 size-5 shrink-0" />
            <span>PetCare · Proyecto final de Desarrollo de Aplicaciones Web en la Nube y Móviles</span>
          </p>
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[auto_minmax(0,1fr)]">
            <dt className="font-extrabold">Integrantes</dt>
            <dd>
              Karen Itzell Sanchez Rodriguez
              <br />
              Brayan Ernesto De los Santos Gonzáles
            </dd>
            <dt className="font-extrabold">Profesor</dt>
            <dd>Zeus Emanuel Gutierrez Cobian</dd>
            <dt className="font-extrabold">Ciclo</dt>
            <dd>2026B</dd>
          </dl>
          <p className="text-muted-foreground">CUCEI – Universidad de Guadalajara</p>
          <p>
            <Link to="/diagrama" className="font-extrabold underline underline-offset-4">
              Cómo funciona PetCare
            </Link>
          </p>
        </div>
        <div className="flex justify-center md:justify-end">
          <MiniCalendario />
        </div>
      </div>
    </footer>
  );
}
