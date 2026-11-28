// Importa o catálogo da Mann (extraído em Desktop/site-rs/mann_extracao) para a tabela `agricolas`.
// Sem preço. Marca = montadora. Entra em Colheitadeiras (veiculos_compativeis) + categoria agrícola.
// Simulação por padrão; use --aplicar para gravar no banco e copiar as imagens.
//   node scripts/catalogo/importar-mann.cjs            (simula)
//   node scripts/catalogo/importar-mann.cjs --aplicar  (grava)
// Reverter:  DELETE FROM agricolas WHERE imagem_origem='mannpecas';
const fs = require("fs");
const path = require("path");

// .env
try {
  for (const l of fs.readFileSync(path.join(__dirname, "..", "..", ".env"), "utf8").split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {}

const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();

const APLICAR = process.argv.includes("--aplicar");
const MANN_DIR = "C:/Users/USER/Desktop/site-rs/mann_extracao";
const IMG_SRC = path.join(MANN_DIR, "imagens");
const UPLOADS = path.resolve(process.env.UPLOADS_DIR || path.join(__dirname, "..", "..", "uploads"));
const IMG_DEST = path.join(UPLOADS, "mann");

// Marca Mann → marca da loja (null = não confirmada)
const MARCA = {
  "JOHN DEERE": "John Deere",
  "PLANTADEIRA JOHN DEERE": "John Deere",
  "JOHN DEERE ALGODÃO": "John Deere",
  "NEW HOLLAND": "New Holland",
  CASE: "Case IH",
  "MASSEY FERGUSSON": "Massey Ferguson",
  "MASSEY FERGUSON": "Massey Ferguson",
  VALTRA: "Valtra",
  FENDT: "Fendt",
  MACDON: "MacDon",
  SEMEATO: "Semeato",
  "VENCE TUDO": "Vence Tudo",
  CAMECO: "Cameco",
  IDEAL: "Ideal",
  GTS: "GTS",
};
// Grupo Mann → categoria agrícola (id, nome)
const CAT = {
  CALDEIRARIA: [125, "Estrutura e Suspensão"],
  SOLDADOS: [125, "Estrutura e Suspensão"],
  USINADOS: [125, "Estrutura e Suspensão"],
  "TÊMPERA": [125, "Estrutura e Suspensão"],
  TEMPERA: [125, "Estrutura e Suspensão"],
  PENEIRAS: [125, "Estrutura e Suspensão"],
  VEDANTES: [120, "Vedações"],
  REVENDA: [128, "Outros Componentes"],
};
const CAT_PADRAO = [128, "Outros Componentes"];

(async () => {
  const produtos = JSON.parse(fs.readFileSync(path.join(MANN_DIR, "produtos.json"), "utf8"));
  // skus já existentes na loja (não sobrescrever)
  const existentesRows = await p.$queryRawUnsafe("SELECT sku FROM agricolas");
  const existentes = new Set(existentesRows.map((r) => String(r.sku)));

  let novos = 0,
    jaExistem = 0,
    semImagem = 0;
  const porMarca = {},
    porCat = {};
  const paraInserir = [];

  for (const pr of produtos) {
    const sku = String(pr.sku || "").trim();
    if (!sku) continue;
    if (existentes.has(sku)) {
      jaExistem++;
      continue;
    }
    const marcaMann = (pr.marca || "").toUpperCase().trim();
    const marca = MARCA[marcaMann] || null;
    const [catId, catNome] = CAT[(pr.grupo || "").toUpperCase().trim()] || CAT_PADRAO;
    const temImg = fs.existsSync(path.join(IMG_SRC, `${sku}.jpg`));
    if (!temImg) semImagem++;
    const veiculos = `COLHEITADEIRA${marca ? " " + marca.toUpperCase() : ""}`;
    paraInserir.push({
      sku,
      nome: pr.nome || sku,
      marca,
      marca_confirmada: marca ? 1 : 0,
      categoria: catNome,
      category_id: catId,
      veiculos,
      codigo_fabricante: sku,
      imagem_principal: temImg ? `mann/${sku}.jpg` : null,
    });
    novos++;
    porMarca[marca || "(sem marca)"] = (porMarca[marca || "(sem marca)"] || 0) + 1;
    porCat[catNome] = (porCat[catNome] || 0) + 1;
  }

  console.log(`\n=== IMPORTAR MANN → agricolas (${APLICAR ? "APLICANDO" : "SIMULAÇÃO"}) ===`);
  console.log(`Produtos no arquivo: ${produtos.length}`);
  console.log(`Novos a inserir: ${novos} | já existem (pulados): ${jaExistem} | sem imagem: ${semImagem}`);
  console.log("Por marca:", JSON.stringify(porMarca));
  console.log("Por categoria:", JSON.stringify(porCat));

  if (!APLICAR) {
    console.log("\n(SIMULAÇÃO — nada gravado. Rode com --aplicar para inserir e copiar as imagens.)");
    await p.$disconnect();
    return;
  }

  // Copia imagens
  fs.mkdirSync(IMG_DEST, { recursive: true });
  let copiadas = 0;
  for (const it of paraInserir) {
    if (!it.imagem_principal) continue;
    const src = path.join(IMG_SRC, `${it.sku}.jpg`);
    const dst = path.join(IMG_DEST, `${it.sku}.jpg`);
    try {
      if (!fs.existsSync(dst)) {
        fs.copyFileSync(src, dst);
        copiadas++;
      }
    } catch (e) {
      console.error("img", it.sku, e.message);
    }
  }
  console.log(`Imagens copiadas para ${IMG_DEST}: ${copiadas}`);

  // Insere em lotes
  const COLS =
    "sku, nome, marca, marca_confirmada, categoria, category_id, veiculos_compativeis, codigo_fabricante, imagem_principal, imagem_origem, estoque, updated_at";
  let inseridos = 0;
  for (let i = 0; i < paraInserir.length; i += 200) {
    const lote = paraInserir.slice(i, i + 200);
    const valores = [];
    const ph = lote
      .map((it) => {
        valores.push(
          it.sku,
          it.nome,
          it.marca,
          it.marca_confirmada,
          it.categoria,
          it.category_id,
          it.veiculos,
          it.codigo_fabricante,
          it.imagem_principal,
          "mannpecas",
          0,
        );
        return "(?,?,?,?,?,?,?,?,?,?,?, NOW(3))";
      })
      .join(",");
    await p.$executeRawUnsafe(`INSERT IGNORE INTO agricolas (${COLS}) VALUES ${ph}`, ...valores);
    inseridos += lote.length;
    if (i % 1000 === 0) console.log(`  inseridos ~${inseridos}/${paraInserir.length}`);
  }
  const [tot] = await p.$queryRawUnsafe(
    "SELECT COUNT(*) n FROM agricolas WHERE imagem_origem='mannpecas'",
  );
  console.log(`\nFIM — linhas Mann na loja agora: ${Number(tot.n)}`);
  await p.$disconnect();
})().catch((e) => {
  console.error("ERRO", e);
  process.exit(1);
});
