// Captura el visor en movil vertical (360x629 DPR 2, como el iframe del Portal)
// y mide las cajas de los controles flotantes y de la barra inferior.
//
//   BASE_URL=http://localhost:5199/concept/ node scripts/cap-movil-barras.mjs <salida.png> [archivo.concepts] [ancho] [alto]
import puppeteer from "puppeteer";
import path from "node:path";

const out = path.resolve(process.argv[2] || "captura.png");
const file = path.resolve(process.argv[3] || "../Ejemplo/Dibujo12.concepts");
const W = Number(process.argv[4] || 360);
const H = Number(process.argv[5] || 629);
const BASE = process.env.BASE_URL || "http://localhost:5199/concept/";

const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 2, isMobile: W < 700, hasTouch: W < 700 });
await page.evaluateOnNewDocument(() => { try { localStorage.setItem("conceptserializer_tema", "oscuro"); } catch {} });
await page.goto(BASE, { waitUntil: "networkidle2" });
for (const b of await page.$$("button")) {
  const t = await page.evaluate((e) => e.textContent, b);
  if (t && t.includes("sin nombre")) { await b.click(); break; }
}
const input = await page.$('input[type="file"]');
await input.uploadFile(file);
await page.waitForSelector(".canvas-wrapper canvas", { timeout: 120000 });
await page.waitForFunction(() => !document.querySelector(".viewer-carga"), { timeout: 120000, polling: 500 }).catch(() => {});
await new Promise((r) => setTimeout(r, 1500));
await page.screenshot({ path: out });
const info = await page.evaluate(() => {
  const r = (s) => [...document.querySelectorAll(s)].map((e) => {
    const b = e.getBoundingClientRect();
    return [e.getAttribute("aria-label") || e.className, Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)];
  });
  return { tools: r(".floating-tools > *"), nav: r(".plano-nav-bar"), op: r(".opacidad-bar"), vw: innerWidth, vh: innerHeight };
});
console.log(JSON.stringify(info));
await browser.close();
