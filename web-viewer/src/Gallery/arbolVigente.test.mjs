import test from "node:test";
import assert from "node:assert/strict";
import { esOculto, soloAlcanzables, conAncestros } from "./arbolVigente.ts";

const fila = (...subs) => ({ subfolders: subs.map((id) => ({ id })) });
const arbol = new Map([["raiz", fila("a")], ["a", fila("b")], ["b", fila()], ["borrada", fila()]]);

test("los ocultos no son dibujos", () => {
  assert.equal(esOculto(".stignore"), true);
  assert.equal(esOculto("plano.concepts"), false);
});

test("una carpeta que ya nadie nombra queda fuera", () => {
  assert.deepEqual([...soloAlcanzables(arbol, "raiz").keys()].sort(), ["a", "b", "raiz"]);
  assert.equal(soloAlcanzables(arbol, "otra"), arbol);
});

test("los ancestros se revalidan de la raiz hacia abajo", () => {
  assert.deepEqual(conAncestros(arbol, ["b", "a"]), ["raiz", "a", "b"]);
});

test("las copias de conflicto de Syncthing no son dibujos", () => {
  assert.ok(esOculto("Planta baja.sync-conflict-20261228-101500-ABC1234.concepts"));
  assert.ok(esOculto("Fotos.sync-conflict-20261228-101500-ABC1234"));
  assert.ok(!esOculto("Planta baja.concepts"));
  assert.ok(!esOculto("Notas sobre sync-conflict.concepts"));
});
