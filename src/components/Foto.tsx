import { PawPrint } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/** Foto de mascota o persona; si falta o no carga, muestra una huellita. */
export function Foto({ src, alt = "", className }: { src: string; alt?: string; className?: string }) {
  const [fallo, setFallo] = useState(false);
  useEffect(() => setFallo(false), [src]);

  if (!src || fallo) {
    return (
      <span className={cn("flex shrink-0 items-center justify-center bg-primary", className)} {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}>
        <PawPrint className="size-1/2" />
      </span>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFallo(true)} className={cn("shrink-0 object-cover", className)} />;
}
