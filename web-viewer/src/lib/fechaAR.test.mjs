// node --test src/lib/fechaAR.test.mjs   (y con TZ=Asia/Tokyo / TZ=America/Los_Angeles: mismos resultados)
//
// Lo que la persona ve va SIEMPRE en hora de Buenos Aires (UTC-3, sin horario de verano), no en la del dispositivo.
import test from "node:test";
import assert from "node:assert/strict";
import { diaAR, inicioDelDiaAR, formatearModificado, fechaHoraExportacion, OPC_AR } from "./fechaAR.ts";
import { copiaAlDia } from "../Gallery/transporteCore.ts";

const T = Date.parse("2026-12-02T01:30:00Z"); // 1/12 22:30 en Buenos Aires (en UTC y en Tokio ya es el 2)

test("diaAR e inicioDelDiaAR: el dia argentino y su 00:00", () => {
  assert.equal(diaAR(T), "2026-12-01");
  assert.equal(diaAR(Date.parse("2026-12-02T02:59:59Z")), "2026-12-01");
  assert.equal(diaAR(Date.parse("2026-12-02T03:00:00Z")), "2026-12-02");
  assert.equal(inicioDelDiaAR(T), Date.parse("2026-12-01T03:00:00Z"));
});

test("formatearModificado: con hora real, hora de Buenos Aires; sin hora, el dia de calendario tal cual (UTC)", () => {
  assert.equal(formatearModificado("2026-12-02T01:30:00Z", true), "01/12 22:30hs");
  assert.equal(formatearModificado("2026-12-02T03:00:00Z", true), "02/12 00:00hs");
  assert.equal(formatearModificado("2027-01-01T02:59:00Z", true), "31/12 23:59hs");
  // sin hora: Drive manda medianoche UTC y es el dia exacto: no se corre
  assert.equal(formatearModificado("2026-12-02T00:00:00Z", false), "02/12");
  assert.equal(formatearModificado(null, true), "");
  assert.equal(formatearModificado("no es fecha", true), "");
});

test("fechaHoraExportacion: la fecha y hora que se estampan en el PDF/ZIP son las de Buenos Aires", () => {
  const { fecha, hora } = fechaHoraExportacion(new Date(T));
  assert.equal(fecha, "1/12/2026");
  assert.match(hora, /^10:30:00/); // 10:30 p. m.
  assert.deepEqual(OPC_AR, { timeZone: "America/Argentina/Buenos_Aires" });
});

test("copiaAlDia (Drive sin hora): el principio del dia es el de Buenos Aires, igual en cualquier zona", () => {
  // Drive informa solo el dia 2026-12-02 (medianoche UTC) = 1/12 21:00 en Buenos Aires -> el dia argentino empieza el 1/12 00:00 ART
  const drive = "2026-12-02T00:00:00Z";
  const inicio = Date.parse("2026-12-01T03:00:00Z");
  assert.equal(copiaAlDia(inicio, drive, false), true);
  assert.equal(copiaAlDia(inicio - 11 * 60_000, drive, false), false);
  assert.equal(copiaAlDia(inicio - 9 * 60_000, drive, false), true); // tolerancia de 10 min
});
