import { useEffect, useState } from "react";

/** La fecha de hoy en el dispositivo; null durante el primer render para coincidir con el servidor. */
export function useHoy(): Date | null {
  const [hoy, setHoy] = useState<Date | null>(null);
  useEffect(() => setHoy(new Date()), []);
  return hoy;
}
