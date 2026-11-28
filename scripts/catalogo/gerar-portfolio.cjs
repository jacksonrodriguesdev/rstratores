// Gera um PDF-portfólio para mandar a clientes: até 70 itens (com foto) de cada categoria
// agrícola (inclui Colheitadeiras e subgrupos). Banco local (Prisma) + Playwright.
// As imagens viram MINIATURAS (240px, JPEG 60%) via canvas -> PDF leve.
// Rodar com o MySQL de pé:  node scripts/catalogo/gerar-portfolio.cjs
const fs = require("fs");
const path = require("path");
try {
  for (const l of fs.readFileSync(path.join(__dirname, "..", "..", ".env"), "utf8").split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {}
const { PrismaClient } = require("@prisma/client");
const { chromium } = require("playwright");
const prisma = new PrismaClient();

const SITE = "https://agropartsuy.com";
const POR_CATEGORIA = 70;
const WHATS = "+55 53 99183-1101";
const OUT = path.join(__dirname, "..", "..", "..", "mann_extracao", "portfolio-agroparts.pdf");

const urlFoto = (ref) => {
  const s = String(ref || "").trim();
  if (!s) return "";
  if (/^https?:\/\//.test(s)) return s;
  if (s.startsWith("/")) return SITE + s;
  return `${SITE}/uploads/${s}`;
};
const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Fotos válidas: com imagem e SEM "redeparts" (marca d'água de terceiros que não deve aparecer).
const FOTO_OK = "imagem_principal IS NOT NULL AND imagem_principal <> '' AND imagem_principal NOT LIKE '%redeparts%'";

// Seções do portfólio por tipo de peça (busca por nome/categoria). Agrícola + Diesel.
const SECOES_DEF = [
  { titulo: "Peneiras", cond: "(nome LIKE '%peneira%' OR categoria LIKE '%peneira%')" },
  { titulo: "Côncavos", cond: "(nome LIKE '%concavo%' OR categoria LIKE '%concavo%')" },
  { titulo: "Engrenagens", cond: "(nome LIKE '%engrenage%' OR categoria LIKE '%engrenage%')" },
  { titulo: "Peças de Motor", cond: "(nome LIKE '%motor%')" },
  { titulo: "Bielas", cond: "(nome LIKE '%biela%')" },
  { titulo: "Pistões", cond: "(nome LIKE '%pistao%' OR nome LIKE '%piston%')" },
  {
    titulo: "Bombas Injetoras",
    cond: "(nome LIKE '%bomba inj%' OR nome LIKE '%injetora%' OR nome LIKE '%injecao%' OR nome LIKE '%bico inj%')",
  },
  {
    titulo: "Bombas Hidráulicas",
    cond: "(nome LIKE '%bomba%' AND (nome LIKE '%hidr%' OR categoria LIKE '%Hidr%'))",
  },
  {
    titulo: "Eletrônicos",
    cond: "(categoria LIKE '%létric%' OR categoria LIKE '%letron%' OR nome LIKE '%sensor%' OR nome LIKE '%eletronic%' OR nome LIKE '%módulo%' OR nome LIKE '%modulo%')",
  },
];

async function main() {
  const secoes = [];
  for (const def of SECOES_DEF) {
    const agri = await prisma.$queryRawUnsafe(
      `SELECT sku, nome, marca, imagem_principal FROM agricolas
       WHERE duplicado_de IS NULL AND ${FOTO_OK} AND ${def.cond}
       ORDER BY (imagem_principal LIKE '/catalogo/%') DESC, nome ASC LIMIT ${POR_CATEGORIA}`,
    );
    const diesel = await prisma
      .$queryRawUnsafe(
        `SELECT sku, nome, marca, imagem_principal FROM products
         WHERE linha='DIESEL' AND ${FOTO_OK} AND ${def.cond}
         ORDER BY nome ASC LIMIT ${POR_CATEGORIA}`,
      )
      .catch(() => []);
    // merge + dedup por sku, prioriza agrícola, corta em 70
    const vistos = new Set();
    const prods = [];
    for (const p of [...agri, ...diesel]) {
      if (prods.length >= POR_CATEGORIA) break;
      if (vistos.has(p.sku)) continue;
      vistos.add(p.sku);
      prods.push(p);
    }
    if (prods.length) secoes.push({ nome: def.titulo, prods });
  }
  const totalItens = secoes.reduce((s, x) => s + x.prods.length, 0);
  console.log(`Categorias com itens: ${secoes.length} | itens: ${totalItens}. Baixando miniaturas…`);

  const browser = await chromium.launch();
  const page = await browser.newPage();

  const miniatura = async (url) => {
    if (!url) return "";
    try {
      const r = await fetch(url);
      if (!r.ok) return "";
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 100) return "";
      const ct = r.headers.get("content-type") || "image/jpeg";
      const orig = `data:${ct};base64,${buf.toString("base64")}`;
      return await page.evaluate(async (src) => {
        const img = new Image();
        img.src = src;
        try {
          await img.decode();
        } catch {
          return "";
        }
        if (!img.naturalWidth) return "";
        const max = 240;
        const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.round(img.naturalWidth * sc);
        const h = Math.round(img.naturalHeight * sc);
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const g = c.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, w, h);
        g.drawImage(img, 0, 0, w, h);
        return c.toDataURL("image/jpeg", 0.6);
      }, orig);
    } catch {
      return "";
    }
  };

  let feito = 0;
  for (const s of secoes) {
    for (const p of s.prods) {
      p.mini = await miniatura(urlFoto(p.imagem_principal));
      if (++feito % 100 === 0) console.log(`  miniaturas ${feito}/${totalItens}`);
    }
  }

  const cardsHtml = (prods) =>
    prods
      .map(
        (p) => `<div class="card">
        <div class="ph">${p.mini ? `<img src="${p.mini}"/>` : '<span class="semf">sin foto</span>'}</div>
        <div class="cod">${esc(p.sku)}</div>
        <div class="nm">${esc(p.nome)}</div>
        ${p.marca ? `<div class="mc">${esc(p.marca)}</div>` : ""}
      </div>`,
      )
      .join("");
  const secoesHtml = secoes
    .map(
      (s) => `<section class="cat">
      <h2>${esc(s.nome)} <span>${s.prods.length} ítems</span></h2>
      <div class="grid">${cardsHtml(s.prods)}</div>
    </section>`,
    )
    .join("");

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"/>
  <style>
    * { box-sizing: border-box; }
    body { margin:0; font-family: Arial, Helvetica, sans-serif; color:#15241c; }
    .cover { height: 1030px; background: linear-gradient(135deg,#06321b,#0a3a21 60%,#0f6b38); color:#eaf5ee; display:flex; flex-direction:column; justify-content:center; padding:0 70px; page-break-after: always; }
    .cover .brand { font-size:48px; font-weight:800; }
    .cover .sub { color:#9fe0b8; letter-spacing:.26em; text-transform:uppercase; font-size:13px; margin-top:6px; font-weight:700; }
    .cover h1 { font-size:42px; font-weight:800; margin:28px 0 12px; max-width:16ch; line-height:1.08; }
    .cover p { color:#cfe6d7; font-size:16px; max-width:52ch; line-height:1.5; }
    .cover .ct { margin-top:34px; font-size:15px; } .cover .ct b { color:#fff; }
    .cat { padding: 22px 34px 6px; page-break-before: always; }
    .cat:first-of-type { page-break-before: avoid; }
    h2 { font-size:19px; color:#06321b; border-bottom:3px solid #0f6b38; padding-bottom:6px; margin:0 0 14px; }
    h2 span { float:right; font-size:12px; color:#7a8a80; font-weight:600; }
    .grid { display:grid; grid-template-columns: repeat(4, 1fr); gap:10px; }
    .card { border:1px solid #e2e8e4; border-radius:8px; padding:7px; break-inside:avoid; }
    .ph { height:110px; display:flex; align-items:center; justify-content:center; background:#fff; overflow:hidden; }
    .ph img { max-width:100%; max-height:110px; object-fit:contain; }
    .semf { font-size:10px; color:#b7c2bb; }
    .cod { font-size:10px; color:#0f6b38; font-weight:700; margin-top:5px; }
    .nm { font-size:10.5px; line-height:1.25; color:#243; max-height:40px; overflow:hidden; }
    .mc { font-size:9px; color:#8a988f; text-transform:uppercase; margin-top:2px; }
  </style></head><body>
    <div class="cover">
      <div class="brand">AGRO PARTS</div>
      <div class="sub">Repuestos Agrícolas · Exportación a Uruguay</div>
      <h1>Portafolio de repuestos</h1>
      <p>Catálogo con repuestos para tractores y cosechadoras. Origen Mercosur (0% de arancel), despacho a todo Uruguay y atención por WhatsApp.</p>
      <div class="ct">WhatsApp <b>${WHATS}</b> &nbsp;·&nbsp; <b>agropartsuy.com</b></div>
    </div>
    ${secoesHtml}
  </body></html>`;

  await page.setContent(html, { waitUntil: "load", timeout: 60000 });
  await page.pdf({
    path: OUT,
    format: "A4",
    printBackground: true,
    margin: { top: "0", bottom: "0", left: "0", right: "0" },
  });
  await browser.close();
  const mb = (fs.statSync(OUT).size / 1024 / 1024).toFixed(1);
  console.log(`PDF gerado: ${OUT} (${mb} MB)`);
}

main()
  .catch((e) => {
    console.error("ERRO", e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
