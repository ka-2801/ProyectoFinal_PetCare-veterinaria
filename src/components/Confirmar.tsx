import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/** Diálogo de confirmación antes de eliminar, cancelar o reiniciar. */
export function Confirmar({
  abierto,
  onCerrar,
  titulo,
  descripcion,
  confirmar,
  volver = "No, volver",
  onConfirmar,
}: {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  descripcion: string;
  confirmar: string;
  volver?: string;
  onConfirmar: () => void;
}) {
  return (
    <AlertDialog open={abierto} onOpenChange={(a) => !a && onCerrar()}>
      <AlertDialogContent className="w-[calc(100%-2rem)] rounded-[2rem] border-0 bg-card sm:rounded-[2rem]">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-2xl">{titulo}</AlertDialogTitle>
          <AlertDialogDescription className="text-base">{descripcion}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:space-x-0">
          <AlertDialogCancel>{volver}</AlertDialogCancel>
          <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:brightness-100" onClick={onConfirmar}>
            {confirmar}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
