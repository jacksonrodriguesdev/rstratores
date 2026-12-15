// Teste de fumaça: abre as páginas principais do site já compilado e confere status e conteúdo.
// Uso: BASE_URL=http://localhost:3000 node scripts/ci/fumaca.cjs   (dados de scripts/ci/semente.cjs)
const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");

// [caminho, status esperado, textos que precisam aparecer]
const PAGINAS = [
  ["/", 200, ["AGRO PARTS", "<h1"]],
  ["/loja", 200, ["CI-0"]],
  // Duas versões, cada uma de um país: espanhol = Uruguai, português = Sul do Brasil (RS, SC e PR)
  ["/pt", 200, ['lang="pt-BR"', 'hrefLang="es-UY"', "Santa Catarina", "/manifest-pt.webmanifest"]],
  // App instalável (PWA) e chave das notificações push
  ["/sw.js", 200, ["notificationclick", "/offline.html"]],
  ["/offline.html", 200, ["Sin conexión"]],
  ["/manifest-pt.webmanifest", 200, ['"start_url": "/pt']],
  ["/api/public/push", 200, ['"chave"']],
  ["/app", 200, ["AGRO PARTS en tu celular"]],
  ["/pt/app", 200, ["A AGRO PARTS no seu celular", "/manifest-pt.webmanifest"]],
  // Canal mayorista (empresas do Uruguai): apresentação, cadastro e portal
  ["/empresas", 200, ["CANAL MAYORISTA", "/empresas/registro"]],
  ["/empresas/registro", 200, ["Registrá tu empresa"]],
  ["/empresas/portal", 200, []],
  // Painel do despachante: abre a tela de entrada; convite sem token mostra "link inválido"
  ["/despachante", 200, []],
  ["/convite-despachante?token=x", 200, []],
  ["/produto/CI-001", 200, ["CI-001", "application/ld+json"]],
  ["/pt/produto/CI-001", 200, ["CI-001"]],
  ["/repuestos", 200, ["John Deere"]],
  ["/repuestos/john-deere", 200, ["John Deere"]],
  ["/repuestos/filtros", 200, ["Filtros"]],
  ["/pt/pecas/colheitadeiras", 200, ["colheitadeiras"]],
  ["/pt/pecas/john-deere/vedacoes", 200, ["John Deere"]],
  // Endereço antigo da versão em português (em espanhol) leva ao novo
  ["/pt/repuestos/cosechadoras", 301, []],
  ["/repuestos/radiadores", 200, ["Radiadores"]],
  // Hubs de marca (engine bilíngue): es Uruguai e pt Rio Grande do Sul
  ["/repuestos-john-deere", 200, ["Repuestos John Deere en Uruguay"]],
  ["/pt/pecas-john-deere", 200, ["Peças John Deere no Rio Grande do Sul"]],
  ["/pt/pecas-massey-ferguson/serie/serie-200", 200, ["Massey Ferguson"]],
  ["/pt/pecas-john-deere/manutencao/filtros-y-aceites", 200, ["Filtros e óleos John Deere"]],
  ["/pt/pecas-ford/componente/motor", 200, ["Motor Ford"]],
  // Cidade da marca (faceta /$local, só espanhol)
  ["/repuestos-john-deere/mercedes", 200, ["Repuestos John Deere en Mercedes"]],
  ["/repuestos-john-deere/ciudad-que-no-existe", 404, []],
  ["/repuestos-massey-ferguson/mercedes", 200, ["Repuestos Massey Ferguson en Mercedes"]],
  ["/repuestos-new-holland/treinta-y-tres", 200, ["Repuestos New Holland en Treinta y Tres"]],
  ["/repuestos-valtra/salto", 200, ["Repuestos Valtra en Salto"]],
  ["/repuestos-case-ih/dolores", 200, ["Repuestos Case IH en Dolores"]],
  ["/repuestos-ford/florida", 200, ["Repuestos Ford en Florida"]],
  ["/repuestos-agrale/melo", 200, ["Repuestos Agrale en Melo"]],
  ["/repuestos-agricolas", 200, ["Departamentos"]],
  ["/repuestos-agricolas/rocha", 200, ["Repuestos agrícolas en Rocha"]],
  ["/pt/pecas-agricolas", 200, ["Paraná"]],
  ["/pt/pecas-agricolas/pelotas", 200, ["Peças agrícolas em Pelotas", "/pt/pecas-agricolas/"]],
  ["/pt/pecas-agricolas/chapeco", 200, ["– SC"]],
  // Cidade gerada dos dados do IBGE e lista de municípios do estado
  ["/pt/pecas-agricolas/abelardo-luz", 200, ["Peças agrícolas em Abelardo Luz – SC", "IBGE"]],
  ["/pt/pecas-agricolas/rio-grande-do-sul", 200, ["Enviamos para as 497 cidades", "Aceguá"]],
  ["/pt/pecas-agricolas/cidade-que-nao-existe", 404, []],
  ["/pt/repuestos-agricolas/pelotas", 301, []],
  // Local na língua do outro país leva para a certa
  ["/repuestos-agricolas/pelotas", 301, []],
  ["/pt/pecas-agricolas/rocha", 301, []],
  ["/catalogos", 200, ["<h1"]],
  ["/ayuda", 200, ["<h1"]],
  ["/guias", 200, ["Guías"]],
  ["/pt/guias/valtra-o-valmet", 200, ["Valtra ou Valmet"]],
  ["/guias/mantenimiento-de-caja-y-transmision", 200, ["caja y la transmisión"]],
  ["/guias/mantenimiento-de-motores-diesel", 200, ["motores diésel"]],
  ["/cotizar", 200, ["<h1"]],
  ["/pt/orcamento", 200, ["<h1"]],
  ["/clima", 200, ["Clima del campo"]],
  ["/pt/clima", 200, ["Clima do campo"]],
  ["/clima/salto", 200, ["Clima en Salto"]],
  ["/pt/clima/pelotas-rs", 200, ["Clima em Pelotas"]],
  ["/pt/ajuda", 200, ["<h1"]],
  ["/pedido-rapido", 200, []],
  ["/login", 200, []],
  ["/cadastro", 200, []],
  ["/sitemap.xml", 200, ["<sitemapindex"]],
  ["/sitemaps/paginas.xml", 200, ["/repuestos-agricolas/rocha", "/pt/pecas-agricolas/pelotas", "/pt/pecas/vedacoes", "/pt/pecas-agricolas/abelardo-luz"]],
  ["/sitemaps/pecas-1.xml", 200, ["CI-001"]],
  ["/robots.txt", 200, ["Sitemap"]],
  ["/feeds/google-merchant.xml", 200, ["<?xml"]],
  ["/feeds/google-merchant-br.xml", 200, ["<?xml"]],
  ["/feeds/meta-catalogo.xml", 200, ["<?xml"]],
  ["/pagar/link-que-nao-existe", 200, ["Link no encontrado"]],
  ["/pt/pagar/link-que-nao-existe", 200, ["Link não encontrado"]],
  ["/pagina-que-nao-existe-ci", 404, []],
];
// Sinais de página quebrada (tela de erro do React/TanStack)
const QUEBRADA = [/Something went wrong/i, /Algo salió mal/i, /Algo deu errado/i, /"statusCode":\s*500/];

(async () => {
  const falhas = [];
  for (const [caminho, status, textos] of PAGINAS) {
    const t0 = Date.now();
    let res, html = "";
    try {
      res = await fetch(BASE + caminho, { redirect: "manual", headers: { "user-agent": "Mozilla/5.0 (CI fumaça)" } });
      html = await res.text();
    } catch (e) {
      falhas.push(`${caminho}: sem resposta (${e.message})`);
      continue;
    }
    const erros = [];
    if (res.status !== status) erros.push(`status ${res.status} (esperado ${status})`);
    for (const t of textos) if (!html.includes(t)) erros.push(`falta "${t}"`);
    if (status === 200) for (const re of QUEBRADA) if (re.test(html)) erros.push(`tela de erro (${re})`);
    console.log(`${erros.length ? "✘" : "✔"} ${String(res.status).padEnd(3)} ${String(Date.now() - t0).padStart(5)}ms ${caminho}${erros.length ? "  ← " + erros.join("; ") : ""}`);
    if (erros.length) falhas.push(`${caminho}: ${erros.join("; ")}`);
  }

  // Aviso da dLocal sem assinatura válida: recusado (ninguém marca um pagamento como pago de fora)
  {
    const r = await fetch(BASE + "/api/public/dlocal/pagamentos", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "V2-HMAC-SHA256, Signature: falsa", "x-date": new Date().toISOString() },
      body: JSON.stringify({ id: "D-falso", status: "PAID" }),
    });
    const ok = r.status === 401;
    console.log(`${ok ? "✔" : "✘"} aviso da dLocal sem assinatura → ${r.status}`);
    if (!ok) falhas.push(`webhook dLocal aceitou aviso falso (${r.status})`);
  }

  // WhatsApp das cotações: todo link do WhatsApp nas páginas principais vai para o número certo
  // (+55 53 99183-1101). Um dígito a menos e nenhuma cotação chega.
  const WHATSAPP = "5553991831101";
  for (const caminho of ["/", "/produto/CI-001", "/repuestos-agricolas/rocha", "/pt"]) {
    const html = await (await fetch(BASE + caminho)).text();
    const numeros = [...html.matchAll(/api\.whatsapp\.com\/send\?phone=(\d+)/g)].map((m) => m[1]);
    const errados = numeros.filter((n) => n !== WHATSAPP);
    const ok = numeros.length > 0 && !errados.length;
    console.log(`${ok ? "✔" : "✘"} WhatsApp em ${caminho}: ${numeros.length} link(s)${errados.length ? ` — ERRADO: ${[...new Set(errados)].join(", ")}` : ""}`);
    if (!ok) falhas.push(`${caminho}: WhatsApp ${numeros.length ? `com número errado (${[...new Set(errados)]})` : "sem link"}`);
  }

  // Uma moeda por país: português (Brasil) só R$, espanhol (Uruguai) só $U
  for (const [caminho, certa, errada] of [
    ["/pt/produto/CI-001", "R$", /\$U\s?\d/],
    ["/produto/CI-001", "$U", /R\$\s?\d/],
  ]) {
    const html = await (await fetch(BASE + caminho)).text();
    const ok = html.includes(certa) && !errada.test(html);
    console.log(`${ok ? "✔" : "✘"} moeda em ${caminho}: ${ok ? `só ${certa}` : "moeda errada ou sem preço"}`);
    if (!ok) falhas.push(`${caminho}: moeda errada (esperado só ${certa})`);
  }

  // Admin sem login: o painel não pode vir no HTML (src/routes/admin.tsx só mostra depois de confirmar
  // a sessão; os dados passam por assertAdmin no servidor)
  for (const caminho of ["/admin", "/admin/analises", "/admin/clientes", "/admin/captura", "/admin/fiscal", "/admin/extratos", "/admin/empresas", "/despachante", "/despachante/cotacoes"]) {
    const adm = await fetch(BASE + caminho, { redirect: "manual" });
    const htmlAdm = adm.status === 200 ? await adm.text() : "";
    const vazou = /Painel de controle|Criador de anúncios|E-mail marketing|Fiscal do MEI|Extrato do banco|Cotações e embarques|Dados para a DU-E/.test(htmlAdm);
    console.log(`${vazou ? "✘" : "✔"} ${adm.status} ${caminho} sem login ${vazou ? "MOSTRA O PAINEL" : "não mostra o painel"}`);
    if (vazou) falhas.push(`${caminho} mostra o painel sem login`);
  }

  // Pasta privada (documentos de exportação do atacado): a rota pública /uploads nunca entrega.
  // Só /api/empresas/arquivo/<id>, para a empresa dona ou o admin. Testa com um arquivo de verdade.
  {
    const fs = require("fs");
    const path = require("path");
    const raiz = path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads"));
    const dir = path.join(raiz, "privado", "ci");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "teste.pdf"), "%PDF-1.4 teste");
    const codigos = [];
    for (const c of ["privado/ci/teste.pdf", "PRIVADO/ci/teste.pdf", "%70rivado/ci/teste.pdf"])
      codigos.push((await fetch(BASE + "/uploads/" + c)).status);
    fs.rmSync(dir, { recursive: true, force: true });
    const ok = codigos.every((s) => s === 404);
    console.log(`${ok ? "✔" : "✘"} /uploads/privado bloqueado (${codigos.join(", ")})`);
    if (!ok) falhas.push(`/uploads/privado entregou arquivo (${codigos.join(", ")})`);
  }

  // Rastreio: grava uma visita e um evento
  for (const corpo of [{ path: "/loja", visitorId: "ci-fumaca", sessionId: "ci-fumaca" }, { path: "/_evento/busca/0%7Cpeca%20ci", pagina: "/loja", visitorId: "ci-fumaca", sessionId: "ci-fumaca" }]) {
    const r = await fetch(BASE + "/api/public/track", { method: "POST", headers: { "content-type": "application/json", "user-agent": "Mozilla/5.0 (CI fumaça)" }, body: JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    const ok = r.status === 200 && j.ok === true;
    console.log(`${ok ? "✔" : "✘"} ${r.status} POST /api/public/track ${corpo.path}`);
    if (!ok) falhas.push(`track ${corpo.path}: ${r.status}`);
  }

  // Face ID (passkeys): a biblioteca carrega no build de produção e gera o desafio
  {
    const r = await fetch(BASE + "/api/auth/passkey/opcoes", { method: "POST", headers: { "content-type": "application/json", host: "localhost:3999" }, body: JSON.stringify({ tipo: "login" }) });
    const j = await r.json().catch(() => ({}));
    const ok = r.status === 200 && !!j.opcoes?.challenge && !!j.token;
    console.log(`${ok ? "✔" : "✘"} ${r.status} POST /api/auth/passkey/opcoes (login com Face ID)`);
    if (!ok) falhas.push(`passkey opcoes: ${r.status} ${JSON.stringify(j)}`);
  }

  // O evento foi para site_eventos (e não para site_visits)?
  if (process.env.DATABASE_URL) {
    const { PrismaClient } = require("@prisma/client");
    const prisma = new PrismaClient();
    const ev = await prisma.site_eventos.count({ where: { visitor_id: "ci-fumaca", tipo: "busca", dado: "0|peca ci" } });
    const antigo = await prisma.site_visits.count({ where: { path: { startsWith: "/_evento/" } } });
    await prisma.$disconnect();
    const ok = ev === 1 && antigo === 0;
    console.log(`${ok ? "✔" : "✘"} evento gravado em site_eventos (${ev}) e nenhum em site_visits (${antigo})`);
    if (!ok) falhas.push("evento não foi para site_eventos");
  }

  if (falhas.length) {
    console.error(`\n${falhas.length} falha(s):\n- ${falhas.join("\n- ")}`);
    process.exit(1);
  }
  console.log("\nTodas as páginas principais OK");
})();
