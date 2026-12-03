/** Copia de los parámetros de búsqueda con `clave` cambiada, o quitada si el valor está vacío. */
export function conParam<T extends object, K extends keyof T & string>(prev: T, clave: K, valor: T[K] | undefined): T {
  const copia = Object.fromEntries(Object.entries(prev).filter(([k]) => k !== clave));
  if (valor !== undefined && valor !== "") copia[clave] = valor;
  return copia as T;
}

/** Minúsculas y sin acentos, para comparar textos al buscar. */
export const normalizar = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
