// fechaAR.ts: unica fuente de "que hora/dia es" para lo que la persona VE: siempre
// America/Argentina/Buenos_Aires (UTC-3, sin horario de verano), nunca la zona del
// dispositivo. Sin Intl: se desplaza -3 h y se leen los getters UTC (rapido,
// determinista, no depende de ICU ni de la zona del navegador).
export const ZONA_AR = "America/Argentina/Buenos_Aires";
const OFFSET_MS = 3 * 3600e3;
const dos = (n: number): string => String(n).padStart(2, "0");
const ms = (v: Date | number | string): number => (v instanceof Date ? v.getTime() : typeof v === "number" ? v : Date.parse(v));

export interface PartesAR { anio: number; mes: number; dia: number; hora: number; min: number; seg: number; dow: number }

export function partesAR(v: Date | number | string = Date.now()): PartesAR | null {
  const t = ms(v);
  if (!Number.isFinite(t)) return null;
  const d = new Date(t - OFFSET_MS);
  return { anio: d.getUTCFullYear(), mes: d.getUTCMonth() + 1, dia: d.getUTCDate(), hora: d.getUTCHours(), min: d.getUTCMinutes(), seg: d.getUTCSeconds(), dow: d.getUTCDay() };
}

/** 'YYYY-MM-DD' del dia argentino de ese instante (hoy si se omite). */
export const diaAR = (v: Date | number | string = Date.now()): string => { const p = partesAR(v); return p ? `${p.anio}-${dos(p.mes)}-${dos(p.dia)}` : ""; };

/** Instante (ms) de las 00:00 ART del dia argentino de v. */
export const inicioDelDiaAR = (v: Date | number | string = Date.now()): number => { const t = ms(v); return Number.isFinite(t) ? Math.floor((t - OFFSET_MS) / 86400e3) * 86400e3 + OFFSET_MS : NaN; };

/** Para toLocale*String / Intl: { timeZone } listo para esparcir. */
export const OPC_AR = Object.freeze({ timeZone: ZONA_AR });

/**
 * "dd/mm" (o "dd/mm hh:mmhs" si hasTime) de la fecha de modificacion que informa Drive.
 * Las fechas sin hora son un dia de calendario guardado como medianoche UTC: se leen en UTC
 * (pasarlas a Buenos Aires las correria un dia hacia atras). Los instantes con hora real
 * se muestran en hora de Buenos Aires.
 */
export function formatearModificado(modifiedAt: string | null, hasTime: boolean): string {
  if (!modifiedAt) return "";
  const d = new Date(modifiedAt);
  if (Number.isNaN(d.getTime())) return "";
  if (!hasTime) return `${dos(d.getUTCDate())}/${dos(d.getUTCMonth() + 1)}`;
  const p = partesAR(d);
  if (!p) return "";
  return `${dos(p.dia)}/${dos(p.mes)} ${dos(p.hora)}:${dos(p.min)}hs`;
}

/** Fecha y hora con que se estampan las exportaciones (PDF/ZIP), en hora de Buenos Aires. */
export function fechaHoraExportacion(now: Date = new Date()): { fecha: string; hora: string } {
  return { fecha: now.toLocaleDateString("es-AR", OPC_AR), hora: now.toLocaleTimeString("es-AR", OPC_AR) };
}
