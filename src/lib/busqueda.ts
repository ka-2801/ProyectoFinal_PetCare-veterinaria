/** Copia de los parámetros de búsqueda con `clave` cambiada, o quitada si el valor está vacío. */
export function conParam<T extends object, K extends keyof T & string>(prev: T, clave: K, valor: T[K] | undefined): T {
  const copia: Record<string, unknown> = { ...prev };
  delete copia[clave];
  if (valor !== undefined && valor !== "") copia[clave] = valor;
  return copia as T;
}
