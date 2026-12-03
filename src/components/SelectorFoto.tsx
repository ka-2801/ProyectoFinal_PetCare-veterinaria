import { Upload } from "lucide-react";
import { useId, useRef } from "react";
import { toast } from "sonner";

import { Campo, claseCampo } from "@/components/Campo";
import { Foto } from "@/components/Foto";
import { Button } from "@/components/ui/button";

/** Reduce la imagen para que quepa sin problema en el almacenamiento del navegador. */
async function archivoAImagen(archivo: File): Promise<string> {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const escala = Math.min(1, 480 / Math.max(img.width, img.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.max(1, Math.round(img.width * escala));
    lienzo.height = Math.max(1, Math.round(img.height * escala));
    const ctx = lienzo.getContext("2d");
    if (!ctx) throw new Error("sin lienzo");
    ctx.drawImage(img, 0, 0, lienzo.width, lienzo.height);
    return lienzo.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Foto por URL o subida desde el dispositivo, con vista previa. */
export function SelectorFoto({ valor, onCambio }: { valor: string; onCambio: (foto: string) => void }) {
  const id = useId();
  const archivoRef = useRef<HTMLInputElement>(null);
  const esSubida = valor.startsWith("data:");

  async function alElegirArchivo(archivo: File | undefined) {
    if (!archivo) return;
    if (!archivo.type.startsWith("image/")) {
      toast.error("Ese archivo no es una imagen.");
      return;
    }
    try {
      onCambio(await archivoAImagen(archivo));
    } catch {
      toast.error("No pudimos leer esa imagen. Prueba con otra.");
    }
  }

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
      <Foto src={valor} alt="Vista previa de la foto" className="size-20 rounded-full border-2 border-primary" />
      <div className="min-w-0 space-y-2">
        <Campo id={id} etiqueta="Foto (URL)" opcional>
          <input
            id={id}
            type="url"
            inputMode="url"
            className={claseCampo}
            placeholder={esSubida ? "Foto subida desde tu dispositivo" : "https://…"}
            value={esSubida ? "" : valor}
            onChange={(e) => onCambio(e.target.value.trim())}
          />
        </Campo>
        <input
          ref={archivoRef}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label="Subir foto desde tu dispositivo"
          tabIndex={-1}
          onChange={(e) => {
            void alElegirArchivo(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => archivoRef.current?.click()}>
          <Upload /> Subir foto
        </Button>
      </div>
    </div>
  );
}
