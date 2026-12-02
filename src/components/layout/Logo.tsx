import { Link } from "@tanstack/react-router";
import { PawPrint } from "lucide-react";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="PetCare, ir al inicio">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary shadow-soft">
        <PawPrint className="size-5" />
      </span>
      <span className="font-display text-2xl font-semibold">PetCare</span>
    </Link>
  );
}
