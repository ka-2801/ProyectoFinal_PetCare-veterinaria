import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Campo, claseCampo, claseDialogo, conError } from "@/components/Campo";
import { SelectorFoto } from "@/components/SelectorFoto";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePetCare } from "@/store/petcare-store";
import { aISO } from "@/store/selectors";
import type { Mascota } from "@/store/types";
import { sinErrores, validarMascota } from "@/store/validaciones";

const ESPECIES = ["Perro", "Gato", "Ave", "Conejo", "Otro"];

function Formulario({ mascota, onCerrar, onGuardada }: { mascota?: Mascota | undefined; onCerrar: () => void; onGuardada?: ((m: Mascota) => void) | undefined }) {
  const { agregarMascota, actualizarMascota } = usePetCare();
  const id = useId();
  const [v, setV] = useState({
    nombre: mascota?.nombre ?? "",
    especie: mascota?.especie ?? "Perro",
    raza: mascota?.raza ?? "",
    fechaNacimiento: mascota?.fechaNacimiento ?? "",
    sexo: mascota?.sexo ?? ("Macho" as Mascota["sexo"]),
    peso: mascota ? String(mascota.peso) : "",
    foto: mascota?.foto ?? "",
    notas: mascota?.notas ?? "",
  });
  const [errores, setErrores] = useState<ReturnType<typeof validarMascota>>({});
  const [guardando, setGuardando] = useState(false);
  const cambiar = <K extends keyof typeof v>(clave: K, valor: (typeof v)[K]) => setV((a) => ({ ...a, [clave]: valor }));
  const especies = ESPECIES.includes(v.especie) ? ESPECIES : [v.especie, ...ESPECIES];

  async function guardar(e: FormEvent) {
    e.preventDefault();
    const hoyISO = aISO(new Date());
    const encontrados = validarMascota(v, hoyISO);
    setErrores(encontrados);
    if (!sinErrores(encontrados)) {
      toast.error("Revisa los campos marcados.");
      return;
    }
    const datos = {
      nombre: v.nombre.trim(),
      especie: v.especie,
      raza: v.raza.trim(),
      fechaNacimiento: v.fechaNacimiento,
      sexo: v.sexo,
      peso: Number(v.peso),
      foto: v.foto,
      notas: v.notas.trim(),
    };
    setGuardando(true);
    try {
      if (mascota) {
        await actualizarMascota(mascota.id, datos);
        toast.success(`Los datos de ${datos.nombre} se actualizaron.`);
        onGuardada?.({ ...mascota, ...datos });
      } else {
        const creada = await agregarMascota(datos);
        toast.success(`${datos.nombre} se agregó a tus mascotas.`, { description: "Ya puedes agendarle citas y registrar sus vacunas." });
        onGuardada?.(creada);
      }
      onCerrar();
    } catch (error) {
      toast.error("No se pudo guardar la mascota.", {
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={guardar} noValidate className="mt-5 space-y-4">
      <SelectorFoto valor={v.foto} onCambio={(foto) => cambiar("foto", foto)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id={`${id}-nombre`} etiqueta="Nombre" error={errores.nombre}>
          <input id={`${id}-nombre`} className={claseCampo} value={v.nombre} onChange={(e) => cambiar("nombre", e.target.value)} autoComplete="off" {...conError(`${id}-nombre`, errores.nombre)} />
        </Campo>
        <Campo id={`${id}-especie`} etiqueta="Especie" error={errores.especie}>
          <select id={`${id}-especie`} className={claseCampo} value={v.especie} onChange={(e) => cambiar("especie", e.target.value)}>
            {especies.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </Campo>
        <Campo id={`${id}-raza`} etiqueta="Raza" error={errores.raza}>
          <input id={`${id}-raza`} className={claseCampo} value={v.raza} onChange={(e) => cambiar("raza", e.target.value)} placeholder="Ej. Mestizo" {...conError(`${id}-raza`, errores.raza)} />
        </Campo>
        <Campo id={`${id}-sexo`} etiqueta="Sexo">
          <select id={`${id}-sexo`} className={claseCampo} value={v.sexo} onChange={(e) => cambiar("sexo", e.target.value === "Hembra" ? "Hembra" : "Macho")}>
            <option>Macho</option>
            <option>Hembra</option>
          </select>
        </Campo>
        <Campo id={`${id}-nacimiento`} etiqueta="Fecha de nacimiento" error={errores.fechaNacimiento} ayuda="Con ella calculamos su edad.">
          <input
            id={`${id}-nacimiento`}
            type="date"
            className={claseCampo}
            value={v.fechaNacimiento}
            onChange={(e) => cambiar("fechaNacimiento", e.target.value)}
            {...conError(`${id}-nacimiento`, errores.fechaNacimiento)}
          />
        </Campo>
        <Campo id={`${id}-peso`} etiqueta="Peso (kg)" error={errores.peso}>
          <input
            id={`${id}-peso`}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            className={claseCampo}
            value={v.peso}
            onChange={(e) => cambiar("peso", e.target.value)}
            {...conError(`${id}-peso`, errores.peso)}
          />
        </Campo>
      </div>
      <Campo id={`${id}-notas`} etiqueta="Notas" opcional>
        <textarea id={`${id}-notas`} rows={2} className={claseCampo} value={v.notas} onChange={(e) => cambiar("notas", e.target.value)} placeholder="Carácter, alergias, cuidados especiales…" />
      </Campo>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCerrar}>
          Cancelar
        </Button>
        <Button type="submit" disabled={guardando}>{guardando ? "Guardando…" : mascota ? "Guardar cambios" : "Guardar mascota"}</Button>
      </div>
    </form>
  );
}

/** Ventana para agregar una mascota o editar una existente. */
export function MascotaFormulario({
  abierto,
  onCerrar,
  mascota,
  onGuardada,
}: {
  abierto: boolean;
  onCerrar: () => void;
  mascota?: Mascota | undefined;
  onGuardada?: (m: Mascota) => void;
}) {
  return (
    <Dialog open={abierto} onOpenChange={(a) => !a && onCerrar()}>
      <DialogContent className={claseDialogo}>
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{mascota ? `Editar a ${mascota.nombre}` : "Agregar mascota"}</DialogTitle>
          <DialogDescription>{mascota ? "Actualiza sus datos y guarda los cambios." : "Cuéntanos de tu peludo para llevar su control."}</DialogDescription>
        </DialogHeader>
        <Formulario mascota={mascota} onCerrar={onCerrar} onGuardada={onGuardada} />
      </DialogContent>
    </Dialog>
  );
}
