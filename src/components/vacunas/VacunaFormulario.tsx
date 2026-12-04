import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Campo, claseCampo, claseDialogo, conError } from "@/components/Campo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePetCare } from "@/store/petcare-store";
import { estadoDeVacuna } from "@/store/selectors";
import type { Vacuna } from "@/store/types";
import { sinErrores, validarVacuna } from "@/store/validaciones";

function Formulario({ vacuna, mascotaInicial, onCerrar }: { vacuna?: Vacuna | undefined; mascotaInicial?: string | undefined; onCerrar: () => void }) {
  const { mascotas, agregarVacuna, actualizarVacuna } = usePetCare();
  const id = useId();
  const [v, setV] = useState({
    mascotaId: vacuna?.mascotaId ?? mascotaInicial ?? "",
    nombre: vacuna?.nombre ?? "",
    fechaAplicacion: vacuna?.fechaAplicacion ?? "",
    proximaFecha: vacuna?.proximaFecha ?? "",
    veterinario: vacuna?.veterinario ?? "",
    observaciones: vacuna?.observaciones ?? "",
  });
  const [errores, setErrores] = useState<ReturnType<typeof validarVacuna>>({});
  const [guardando, setGuardando] = useState(false);
  const cambiar = (clave: keyof typeof v, valor: string) => setV((a) => ({ ...a, [clave]: valor }));

  async function guardar(e: FormEvent) {
    e.preventDefault();
    const encontrados = validarVacuna(v);
    setErrores(encontrados);
    if (!sinErrores(encontrados)) {
      toast.error("Revisa los campos marcados.");
      return;
    }
    const datos: Omit<Vacuna, "id"> = {
      mascotaId: v.mascotaId,
      nombre: v.nombre.trim(),
      fechaAplicacion: v.fechaAplicacion || null,
      proximaFecha: v.proximaFecha || null,
      veterinario: v.veterinario.trim(),
      observaciones: v.observaciones.trim(),
      estado: estadoDeVacuna(v.fechaAplicacion || null, v.proximaFecha || null),
    };
    setGuardando(true);
    try {
      if (vacuna) {
        await actualizarVacuna(vacuna.id, datos);
        toast.success(`La vacuna ${datos.nombre} se actualizó.`);
      } else {
        await agregarVacuna(datos);
        toast.success(`La vacuna ${datos.nombre} quedó registrada.`);
      }
      onCerrar();
    } catch (error) {
      toast.error("No se pudo guardar la vacuna.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={guardar} noValidate className="mt-5 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id={`${id}-mascota`} etiqueta="Mascota" error={errores.mascotaId}>
          <select id={`${id}-mascota`} className={claseCampo} value={v.mascotaId} onChange={(e) => cambiar("mascotaId", e.target.value)} {...conError(`${id}-mascota`, errores.mascotaId)}>
            <option value="">Selecciona…</option>
            {mascotas.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre}
              </option>
            ))}
          </select>
        </Campo>
        <Campo id={`${id}-nombre`} etiqueta="Nombre de la vacuna" error={errores.nombre}>
          <input id={`${id}-nombre`} className={claseCampo} value={v.nombre} onChange={(e) => cambiar("nombre", e.target.value)} placeholder="Ej. Antirrábica" {...conError(`${id}-nombre`, errores.nombre)} />
        </Campo>
        <Campo id={`${id}-aplicacion`} etiqueta="Fecha de aplicación" error={errores.fechaAplicacion} ayuda="Déjala vacía si aún no se aplica.">
          <input id={`${id}-aplicacion`} type="date" className={claseCampo} value={v.fechaAplicacion} onChange={(e) => cambiar("fechaAplicacion", e.target.value)} {...conError(`${id}-aplicacion`, errores.fechaAplicacion)} />
        </Campo>
        <Campo id={`${id}-proxima`} etiqueta="Próxima fecha" error={errores.proximaFecha} ayuda="La que te indicó tu veterinario.">
          <input id={`${id}-proxima`} type="date" className={claseCampo} value={v.proximaFecha} onChange={(e) => cambiar("proximaFecha", e.target.value)} {...conError(`${id}-proxima`, errores.proximaFecha)} />
        </Campo>
      </div>
      <Campo id={`${id}-veterinario`} etiqueta="Veterinario" opcional>
        <input id={`${id}-veterinario`} className={claseCampo} value={v.veterinario} onChange={(e) => cambiar("veterinario", e.target.value)} placeholder="Ej. MVZ. Ana Torres" />
      </Campo>
      <Campo id={`${id}-observaciones`} etiqueta="Observaciones" opcional>
        <textarea id={`${id}-observaciones`} rows={2} className={claseCampo} value={v.observaciones} onChange={(e) => cambiar("observaciones", e.target.value)} />
      </Campo>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCerrar}>
          Cancelar
        </Button>
        <Button type="submit" disabled={guardando}>{guardando ? "Guardando…" : vacuna ? "Guardar cambios" : "Guardar vacuna"}</Button>
      </div>
    </form>
  );
}

/** Ventana para registrar una vacuna o editar una existente. */
export function VacunaFormulario({
  abierto,
  onCerrar,
  vacuna,
  mascotaInicial,
}: {
  abierto: boolean;
  onCerrar: () => void;
  vacuna?: Vacuna | undefined;
  mascotaInicial?: string | undefined;
}) {
  return (
    <Dialog open={abierto} onOpenChange={(a) => !a && onCerrar()}>
      <DialogContent className={claseDialogo}>
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{vacuna ? "Editar vacuna" : "Registrar vacuna"}</DialogTitle>
          <DialogDescription>Anota lo que indicó tu veterinario; PetCare solo lleva el registro.</DialogDescription>
        </DialogHeader>
        <Formulario vacuna={vacuna} mascotaInicial={mascotaInicial} onCerrar={onCerrar} />
      </DialogContent>
    </Dialog>
  );
}
