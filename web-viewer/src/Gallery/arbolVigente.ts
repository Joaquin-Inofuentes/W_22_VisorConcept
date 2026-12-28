/**
 * Lo que la galeria y la busqueda pueden ofrecer del arbol cacheado. Logica pura (sin red ni config),
 * para probarla con `node --test`, igual que `cacheFrescura.ts`.
 */

/** Archivos ocultos o del sincronizador (.stignore, .DS_Store, las copias «x.sync-conflict-AAAAMMDD-HHMMSS-ID.ext»
 *  de Syncthing): nunca son dibujos. */
export function esOculto(nombre: string): boolean {
  return nombre.trim().startsWith(".") || /\.sync-conflict-\d{8}-\d{6}/i.test(nombre);
}

/**
 * Carpetas que todavia cuelgan de la raiz. El cache guarda para siempre la fila de una carpeta borrada o
 * movida en Drive; si ningun listado vigente la nombra, sus dibujos ya no existen. Sin la fila raiz no se
 * puede saber y se devuelve el arbol tal cual.
 */
export function soloAlcanzables<T extends { subfolders: { id: string }[] }>(
  arbol: Map<string, T>,
  raizId: string
): Map<string, T> {
  if (!arbol.has(raizId)) return arbol;
  const vivas = new Map<string, T>();
  const cola = [raizId];
  while (cola.length > 0) {
    const id = cola.pop()!;
    const fila = arbol.get(id);
    if (!fila || vivas.has(id)) continue;
    vivas.set(id, fila);
    fila.subfolders.forEach((sub) => cola.push(sub.id));
  }
  return vivas;
}

/** Las carpetas dadas y todas las que las contienen, de la raiz hacia abajo. */
export function conAncestros<T extends { subfolders: { id: string }[] }>(
  arbol: Map<string, T>,
  ids: string[]
): string[] {
  const padre = new Map<string, string>();
  arbol.forEach((fila, id) => fila.subfolders.forEach((sub) => padre.set(sub.id, id)));
  const profundidad = new Map<string, number>();
  for (const inicial of ids) {
    const cadena: string[] = [];
    for (let id: string | undefined = inicial; id && !cadena.includes(id); id = padre.get(id)) cadena.push(id);
    cadena.reverse().forEach((id, i) => profundidad.set(id, i));
  }
  return [...profundidad.keys()].sort((a, b) => profundidad.get(a)! - profundidad.get(b)!);
}
