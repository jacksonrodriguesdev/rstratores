// Campanhas e cupons no servidor: tabelas (criadas sozinhas em produção), campanha no ar (com
// memória de 30 s), descontos da fase para o cálculo de preço, peças em oferta e cupons.
import { prisma } from "./prisma";
import {
  CONFIG_PADRAO,
  aplicarCupom,
  escopoVazio,
  faseDe,
  lerEscopo,
  regraValeNa,
  subtotalElegivel,
  type CampanhaPublica,
  type ConfigCampanha,
  type Fase,
  type Regra,
} from "./campanha-comum";
import { fotoInvalida } from "./fotos";

const SQL = [
  `CREATE TABLE IF NOT EXISTS \`campanhas\` (
    \`id\` INTEGER NOT NULL AUTO_INCREMENT,
    \`nome\` VARCHAR(120) NOT NULL,
    \`tipo\` VARCHAR(20) NOT NULL DEFAULT 'BLACK_FRIDAY',
    \`ativa\` BOOLEAN NOT NULL DEFAULT false,
    \`pre_inicio\` DATETIME(3) NOT NULL,
    \`inicio\` DATETIME(3) NOT NULL,
    \`fim\` DATETIME(3) NOT NULL,
    \`tema\` VARCHAR(20) NOT NULL DEFAULT 'black',
    \`config\` TEXT NULL,
    \`created_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updated_at\` DATETIME(3) NOT NULL,
    PRIMARY KEY (\`id\`)
  ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`campanha_regras\` (
    \`id\` INTEGER NOT NULL AUTO_INCREMENT,
    \`campanha_id\` INTEGER NOT NULL,
    \`tipo\` VARCHAR(12) NOT NULL,
    \`alvo\` VARCHAR(191) NOT NULL DEFAULT '',
    \`pct\` DOUBLE NOT NULL,
    \`fase\` VARCHAR(10) NOT NULL DEFAULT 'BLACK',
    \`destaque\` BOOLEAN NOT NULL DEFAULT false,
    INDEX \`campanha_regras_campanha_id_idx\`(\`campanha_id\`),
    PRIMARY KEY (\`id\`),
    CONSTRAINT \`campanha_regras_campanha_id_fkey\` FOREIGN KEY (\`campanha_id\`) REFERENCES \`campanhas\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
  ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`cupons\` (
    \`id\` INTEGER NOT NULL AUTO_INCREMENT,
    \`codigo\` VARCHAR(40) NOT NULL,
    \`campanha_id\` INTEGER NULL,
    \`tipo\` VARCHAR(12) NOT NULL,
    \`valor\` DOUBLE NOT NULL DEFAULT 0,
    \`moeda\` VARCHAR(3) NOT NULL DEFAULT 'UYU',
    \`minimo\` DOUBLE NOT NULL DEFAULT 0,
    \`descricao\` VARCHAR(300) NULL,
    \`descricao_pt\` VARCHAR(300) NULL,
    \`inicio\` DATETIME(3) NULL,
    \`fim\` DATETIME(3) NULL,
    \`revelar_em\` DATETIME(3) NULL,
    \`max_usos\` INTEGER NOT NULL DEFAULT 0,
    \`usos\` INTEGER NOT NULL DEFAULT 0,
    \`por_cliente\` INTEGER NOT NULL DEFAULT 1,
    \`so_primeira_compra\` BOOLEAN NOT NULL DEFAULT false,
    \`publico\` BOOLEAN NOT NULL DEFAULT true,
    \`ativo\` BOOLEAN NOT NULL DEFAULT true,
    \`created_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updated_at\` DATETIME(3) NOT NULL,
    UNIQUE INDEX \`cupons_codigo_key\`(\`codigo\`),
    INDEX \`cupons_campanha_id_idx\`(\`campanha_id\`),
    PRIMARY KEY (\`id\`),
    CONSTRAINT \`cupons_campanha_id_fkey\` FOREIGN KEY (\`campanha_id\`) REFERENCES \`campanhas\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
  ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`cupom_usuario\` (
    \`id\` INTEGER NOT NULL AUTO_INCREMENT,
    \`cupom_id\` INTEGER NOT NULL,
    \`user_id\` INTEGER NOT NULL,
    \`expira_em\` DATETIME(3) NULL,
    \`usado_em\` DATETIME(3) NULL,
    \`created_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updated_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE INDEX \`cupom_usuario_cupom_id_user_id_key\`(\`cupom_id\`, \`user_id\`),
    INDEX \`cupom_usuario_user_id_idx\`(\`user_id\`),
    PRIMARY KEY (\`id\`),
    CONSTRAINT \`cupom_usuario_cupom_id_fkey\` FOREIGN KEY (\`cupom_id\`) REFERENCES \`cupons\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT \`cupom_usuario_user_id_fkey\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
  ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`cupom_usos\` (
    \`id\` INTEGER NOT NULL AUTO_INCREMENT,
    \`cupom_id\` INTEGER NOT NULL,
    \`user_id\` INTEGER NULL,
    \`link_id\` INTEGER NULL,
    \`desconto\` INTEGER NOT NULL DEFAULT 0,
    \`moeda\` VARCHAR(3) NOT NULL DEFAULT 'UYU',
    \`created_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX \`cupom_usos_cupom_id_idx\`(\`cupom_id\`),
    INDEX \`cupom_usos_user_id_idx\`(\`user_id\`),
    PRIMARY KEY (\`id\`),
    CONSTRAINT \`cupom_usos_cupom_id_fkey\` FOREIGN KEY (\`cupom_id\`) REFERENCES \`cupons\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
  ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
];
let tabelas: Promise<void> | null = null;
export function garantirTabelasCampanha() {
  tabelas ??= (async () => {
    for (const s of SQL) await prisma.$executeRawUnsafe(s);
    await garantirColunasCupons();
  })().catch((e) => {
    tabelas = null;
    throw e;
  });
  return tabelas;
}

// Colunas novas do cupom (port do Repuestos Avenida). MySQL não tem ADD COLUMN IF NOT EXISTS,
// então cada ALTER roda isolado e ignora o erro de "coluna já existe" (produção e banco de teste).
const COLUNAS_CUPONS = [
  "ADD COLUMN `max_desconto` DOUBLE NOT NULL DEFAULT 0",
  "ADD COLUMN `escopo` TEXT NULL",
  "ADD COLUMN `imagem` VARCHAR(300) NULL",
  "ADD COLUMN `email_especifico` VARCHAR(191) NULL",
  "ADD COLUMN `utm_campaign` VARCHAR(100) NULL",
  "ADD COLUMN `stackable` BOOLEAN NOT NULL DEFAULT false",
  "ADD COLUMN `remarketing` BOOLEAN NOT NULL DEFAULT false",
  "ADD COLUMN `resgate_pos_exp` BOOLEAN NOT NULL DEFAULT false",
  "ADD COLUMN `resgate_validade_dias` INTEGER NULL",
];
async function garantirColunasCupons() {
  for (const alter of COLUNAS_CUPONS) {
    await prisma.$executeRawUnsafe(`ALTER TABLE \`cupons\` ${alter}`).catch(() => {});
  }
}

export const lerConfigCampanha = (s: string | null | undefined): ConfigCampanha => {
  try {
    return { ...CONFIG_PADRAO, ...(s ? JSON.parse(s) : {}) };
  } catch {
    return { ...CONFIG_PADRAO };
  }
};

// ---------------------------------------------------------------- campanha no ar
export type CampanhaNoAr = {
  id: number;
  nome: string;
  tema: string;
  pre_inicio: Date;
  inicio: Date;
  fim: Date;
  config: ConfigCampanha;
  regras: Array<Regra & { fase: string; destaque: boolean }>;
};
let memo: { c: CampanhaNoAr | null; em: number } | null = null;
export const limparCacheCampanha = () => {
  memo = null;
};

function montar(row: any): CampanhaNoAr {
  return {
    id: row.id,
    nome: row.nome,
    tema: row.tema,
    pre_inicio: row.pre_inicio,
    inicio: row.inicio,
    fim: row.fim,
    config: lerConfigCampanha(row.config),
    regras: row.regras.map((r: any) => ({
      tipo: r.tipo as Regra["tipo"],
      alvo: r.alvo,
      pct: r.pct,
      fase: r.fase,
      destaque: r.destaque,
    })),
  };
}

// Prévia do admin com nenhuma campanha ativa: a última editada (para conferir antes de ligar)
export async function ultimaCampanha(): Promise<CampanhaNoAr | null> {
  await garantirTabelasCampanha();
  const row = await prisma.campanhas.findFirst({
    orderBy: { updated_at: "desc" },
    include: { regras: true },
  });
  return row ? montar(row) : null;
}

export async function campanhaAtiva(): Promise<CampanhaNoAr | null> {
  if (memo && Date.now() - memo.em < 30_000) return memo.c;
  let c: CampanhaNoAr | null = null;
  try {
    await garantirTabelasCampanha();
    const row = await prisma.campanhas.findFirst({
      where: { ativa: true, fim: { gt: new Date() } },
      orderBy: { inicio: "asc" },
      include: { regras: true },
    });
    if (row) c = montar(row);
  } catch (e) {
    console.error("campanha:", e);
  }
  memo = { c, em: Date.now() };
  return c;
}

// Descontos para o cálculo de preço (precos.server → configPrecos)
export async function campanhaParaPrecos(agora = new Date()) {
  const c = await campanhaAtiva();
  if (!c) return { campanha: null, proximaMudanca: null as Date | null };
  const fase = faseDe(c, agora);
  const proxima =
    fase === "AGUARDANDO"
      ? c.pre_inicio
      : fase === "PRE"
        ? c.inicio
        : fase === "BLACK"
          ? c.fim
          : null;
  if (fase !== "PRE" && fase !== "BLACK") return { campanha: null, proximaMudanca: proxima };
  const regras = c.regras
    .filter((r) => regraValeNa(r.fase, fase))
    .map(({ tipo, alvo, pct }) => ({ tipo, alvo, pct }));
  return {
    campanha: regras.length ? { id: c.id, selo: c.config.selo || "BLACK", fase, regras } : null,
    proximaMudanca: proxima,
  };
}

// O que o navegador recebe (layout raiz): fase, alvo da contagem e textos. previa = admin simulando.
export async function campanhaPublica(
  previa?: "PRE" | "BLACK" | null,
): Promise<CampanhaPublica | null> {
  const c = (await campanhaAtiva()) ?? (previa ? await ultimaCampanha() : null);
  if (!c) return null;
  const real = faseDe(c);
  const fase: Fase = previa ?? real;
  if (fase !== "PRE" && fase !== "BLACK") return null;
  const regras = c.regras.filter((r) => regraValeNa(r.fase, fase));
  return {
    id: c.id,
    nome: c.nome,
    fase,
    tema: c.tema,
    alvo: (fase === "PRE" ? c.inicio : c.fim).toISOString(),
    maxPct: Math.round(regras.reduce((m, r) => Math.max(m, r.pct), 0)),
    config: c.config,
    ...(previa && previa !== real && { previa: true }),
  };
}

// Peças em oferta na campanha (vitrine da home e da página da campanha): as das regras em destaque
// (ou todas as regras, se nenhuma estiver em destaque), com preço e de preferência com foto
export async function pecasDaCampanha(
  limite = 24,
  fase?: "PRE" | "BLACK",
  campanha?: CampanhaNoAr | null,
) {
  const c = campanha ?? (await campanhaAtiva());
  if (!c) return [];
  const f = fase ?? faseDe(c);
  if (f !== "PRE" && f !== "BLACK") return [];
  const regras = c.regras.filter((r) => regraValeNa(r.fase, f));
  const base = regras.some((r) => r.destaque) ? regras.filter((r) => r.destaque) : regras;
  if (!base.length) return [];
  const ou: any[] = [];
  for (const r of base) {
    if (r.tipo === "ITEM") ou.push({ sku: r.alvo });
    else if (r.tipo === "CATEGORIA") ou.push({ categoria: r.alvo });
    else if (r.tipo === "MARCA") ou.push({ marca: r.alvo });
    else if (r.tipo === "TUDO") ou.push({});
  }
  const rows = await prisma.agricolas.findMany({
    where: { duplicado_de: null, preco_brl: { gt: 0 }, OR: ou },
    orderBy: [{ imagem_principal: "desc" }, { estoque: "desc" }],
    take: limite * 3,
  });
  // Com foto primeiro (sem as fotos provisórias do fornecedor)
  const comFoto = (p: (typeof rows)[number]) =>
    !!p.imagem_principal && !fotoInvalida(p.imagem_principal);
  return [...rows.filter(comFoto), ...rows.filter((p) => !comFoto(p))].slice(0, limite);
}

// ---------------------------------------------------------------- cupons
export async function cuponsPublicos() {
  await garantirTabelasCampanha();
  const agora = new Date();
  return prisma.cupons.findMany({
    where: { ativo: true, publico: true, OR: [{ fim: null }, { fim: { gt: agora } }] },
    orderBy: [{ revelar_em: "asc" }, { id: "desc" }],
    take: 40,
  });
}

// Item do link para o cálculo de escopo (preço em centavos, como no links_pagamento.itens)
export type ItemCupom = {
  sku?: string | null;
  codigo?: string | null;
  preco?: number | null;
  quantidade?: number | null;
};
// Resolve categoria/marca dos itens pelo catálogo (para o escopo por categoria/marca)
async function resolverItens(itens: ItemCupom[]) {
  const skus = [...new Set(itens.map((i) => i.sku).filter(Boolean))].map(String);
  const rows = skus.length
    ? await prisma.agricolas.findMany({
        where: { sku: { in: skus } },
        select: { sku: true, categoria: true, marca: true },
      })
    : [];
  const porSku = new Map(rows.map((r) => [r.sku, r]));
  return itens.map((i) => {
    const r = i.sku ? porSku.get(i.sku) : undefined;
    return {
      sku: i.sku ?? null,
      codigo: i.codigo ?? null,
      categoria: r?.categoria ?? null,
      marca: r?.marca ?? null,
      valor: (Number(i.preco) || 0) * (Number(i.quantidade) || 0),
    };
  });
}

// Cupom num link de pagamento (admin): valida e devolve o desconto em centavos.
// "itens" (quando enviados) permitem o escopo por categoria/marca/peça.
export async function validarCupom(
  codigo: string,
  o: { subtotal: number; moeda: string; email?: string | null; itens?: ItemCupom[] },
) {
  await garantirTabelasCampanha();
  const c = await prisma.cupons.findUnique({ where: { codigo: codigo.trim().toUpperCase() } });
  if (!c) return { ok: false as const, motivo: "inativo" as const };
  const agora = new Date();

  // Cupom VIP: só o e-mail indicado
  if (
    c.email_especifico &&
    (!o.email || o.email.toLowerCase() !== c.email_especifico.toLowerCase())
  )
    return { ok: false as const, motivo: "inativo" as const };

  // Cliente (carteira / limite por cliente / primeira compra)
  const u = o.email
    ? await prisma.users.findUnique({
        where: { email: o.email.toLowerCase() },
        select: { id: true },
      })
    : null;

  // Expirado/inativo: só passa se "resgate pós-expiração" e o cliente guardou a tempo na carteira
  const expiradoOuInativo = !c.ativo || (c.fim && c.fim.getTime() < agora.getTime());
  if (expiradoOuInativo) {
    let liberado = false;
    if (c.resgate_pos_exp && u) {
      const w = await prisma.cupom_usuario.findUnique({
        where: { cupom_id_user_id: { cupom_id: c.id, user_id: u.id } },
      });
      if (w) {
        liberado = true;
        if (c.resgate_validade_dias) {
          const limite = new Date(w.created_at).getTime() + c.resgate_validade_dias * 86400000;
          if (limite < agora.getTime()) liberado = false;
        }
      }
    }
    if (!liberado)
      return { ok: false as const, motivo: c.ativo ? ("vencido" as const) : ("inativo" as const) };
  }

  // Subtotal elegível pelo escopo (categorias/marcas/peças)
  const esc = lerEscopo(c.escopo);
  let base = o.subtotal;
  if (!escopoVazio(esc))
    base = o.itens?.length ? subtotalElegivel(esc, await resolverItens(o.itens)) : 0;

  // Desconto (ativo/fim já tratados acima → bypass na aplicarCupom); mínimo cai sobre o elegível
  const r = aplicarCupom({ ...c, ativo: true, fim: null }, base, o.moeda, agora);
  if (!r.ok) return r;

  // Por cliente e primeira compra: pelos links pagos da conta com esse e-mail
  if (u && (c.por_cliente > 0 || c.so_primeira_compra)) {
    if (c.so_primeira_compra) {
      const pagos = await prisma.links_pagamento.count({
        where: { user_id: u.id, status: "PAGO" },
      });
      if (pagos > 0) return { ok: false as const, motivo: "primeira_compra" as const };
    }
    if (c.por_cliente > 0) {
      const usados = await prisma.links_pagamento.count({
        where: { user_id: u.id, cupom: c.codigo, status: { in: ["PAGO", "ABERTO"] } },
      });
      if (usados >= c.por_cliente) return { ok: false as const, motivo: "limite_cliente" as const };
    }
  }
  return { ...r, cupom: c };
}

const diaMesAno = (d: Date | string) => {
  const x = new Date(d);
  const z = (n: number) => String(n).padStart(2, "0");
  return `${z(x.getDate())}/${z(x.getMonth() + 1)}/${x.getFullYear()}`;
};

// Avisar a base sobre um cupom novo: cria uma campanha de e-mail (Resend) e dispara um push.
// Usado quando o admin marca "notificar" ao salvar um cupom público e ativo.
export async function avisarCupomDaBase(cupomId: number) {
  await garantirTabelasCampanha();
  const c = await prisma.cupons.findUnique({ where: { id: cupomId } });
  if (!c || !c.ativo || !c.publico) return null;
  const pt = c.moeda === "BRL";
  const desc = (pt ? c.descricao_pt || c.descricao : c.descricao) || "";
  const valorTxt =
    c.tipo === "PERCENT"
      ? `${c.valor}%`
      : c.tipo === "FRETE"
        ? pt
          ? "frete grátis"
          : "envío gratis"
        : `${c.valor} ${c.moeda}`;
  const validade = c.fim ? `${pt ? "Vale até" : "Válido hasta el"} ${diaMesAno(c.fim)}` : "";

  // E-mail (se o Resend estiver configurado)
  try {
    const { resendConfigurado, processarCampanha } = await import("./email.server");
    if (resendConfigurado()) {
      const { novoBloco, TEMAS } = await import("./email-blocos");
      const tema = TEMAS[0];
      const conteudo = {
        titulo: "",
        texto: "",
        produtos: [],
        cor: tema.cor,
        tema: { ...tema.tema },
        blocos: [
          novoBloco("HERO", {
            selo: pt ? "CUPOM" : "CUPÓN",
            titulo: pt ? "Novo cupom para você" : "Nuevo cupón para vos",
            texto: desc,
            botao: pt ? "Ver cupons" : "Ver cupones",
            link: "/cupones",
          }),
          novoBloco("CUPOM", {
            codigo: c.codigo,
            texto: pt ? "Use este código no seu pedido" : "Usá este código en tu pedido",
            validade,
            estilo: "ticket",
            botao: pt ? "Ver meus cupons" : "Ver mis cupones",
            link: "/cupones",
          }),
          novoBloco("WHATSAPP"),
        ],
      };
      const camp = await prisma.email_campanhas.create({
        data: {
          nome: `🎟️ Cupom ${c.codigo}`.slice(0, 150),
          assunto: pt
            ? `{{nombre}}, seu cupom ${c.codigo} (${valorTxt})`
            : `{{nombre}}, tu cupón ${c.codigo} (${valorTxt})`,
          preheader: desc || validade,
          conteudo: JSON.stringify(conteudo),
          publico: JSON.stringify({ tipo: "todos", departamentos: [], dias: 30 }),
        },
      });
      const { SITE_URL } = await import("./site");
      void processarCampanha(camp.id, SITE_URL).catch((e) => console.error("cupom e-mail:", e));
    }
  } catch (e) {
    console.error("cupom e-mail:", e);
  }

  // Push para a base (no idioma do cupom)
  try {
    const { enviarPush } = await import("./push.server");
    const { SITE_URL } = await import("./site");
    await enviarPush(
      { tipo: "todos", idioma: pt ? "pt" : "es" },
      {
        titulo: pt ? `🎟️ Cupom ${valorTxt}` : `🎟️ Cupón ${valorTxt}`,
        texto: desc || (pt ? "Toque para ver seus cupons" : "Tocá para ver tus cupones"),
        url: `${SITE_URL}/cupones`,
      },
      "cupom",
    );
  } catch (e) {
    console.error("cupom push:", e);
  }

  // Sininho (clientes com conta): cai na mesma caixa das novidades de pedido, com link p/ /cupones
  try {
    const titulo = (
      pt ? `🎟️ Cupom ${c.codigo} (${valorTxt})` : `🎟️ Cupón ${c.codigo} (${valorTxt})`
    ).slice(0, 200);
    const texto =
      desc || validade || (pt ? "Toque para ver seus cupons" : "Tocá para ver tus cupones");
    const ids = await prisma.users.findMany({ select: { id: true } });
    for (let i = 0; i < ids.length; i += 500) {
      await prisma.notificacoes.createMany({
        data: ids
          .slice(i, i + 500)
          .map((u) => ({ user_id: u.id, titulo, texto, link: "/cupones" })),
      });
    }
  } catch (e) {
    console.error("cupom sininho:", e);
  }
  return { ok: true as const };
}

// "Modelo" de datas dobles (01/01, 02/02 … 12/12) do ano: cria os cupons que faltarem.
export async function gerarCuponsDatasDobles(): Promise<{ criados: number }> {
  await garantirTabelasCampanha();
  const ano = new Date().getFullYear();
  let criados = 0;
  for (let m = 1; m <= 12; m++) {
    const dia = `${ano}-${String(m).padStart(2, "0")}-${String(m).padStart(2, "0")}`;
    const codigo = `DUPLO${String(m).padStart(2, "0")}${String(m).padStart(2, "0")}`;
    if (await prisma.cupons.findUnique({ where: { codigo }, select: { id: true } })) continue;
    const rand = Math.random() * 100;
    const [tipo, valor, max_desconto] =
      rand <= 40
        ? (["PERCENT", 5, 0] as const)
        : rand <= 70
          ? (["FRETE", 0, 0] as const)
          : rand <= 90
            ? (["PERCENT", 8, 0] as const)
            : (["PERCENT", 10, 0] as const);
    await prisma.cupons.create({
      data: {
        codigo,
        tipo,
        valor,
        max_desconto,
        minimo: 0,
        max_usos: 0,
        por_cliente: 1,
        inicio: new Date(`${dia}T00:00:00`),
        fim: new Date(`${dia}T23:59:59`),
        ativo: true,
        publico: true,
        descricao: `Fechas dobles ${String(m).padStart(2, "0")}/${String(m).padStart(2, "0")}`,
        descricao_pt: `Datas dobles ${String(m).padStart(2, "0")}/${String(m).padStart(2, "0")}`,
      },
    });
    criados++;
  }
  return { criados };
}

// Link pago com cupom: conta o uso
export async function contarUsoCupom(codigo: string | null | undefined) {
  if (!codigo) return;
  await garantirTabelasCampanha();
  await prisma.cupons.updateMany({ where: { codigo }, data: { usos: { increment: 1 } } });
}

// ---------------------------------------------------------------- carteira de cupons
// Guarda (resgata) um cupom na carteira do cliente. Idempotente. Lança Error com mensagem clara.
export async function guardarNaCarteira(userId: number, codigo: string) {
  await garantirTabelasCampanha();
  const c = await prisma.cupons.findUnique({
    where: { codigo: codigo.trim().toUpperCase() },
  });
  if (!c || !c.ativo || !c.publico) throw new Error("Cupom indisponível.");
  if (c.fim && c.fim.getTime() < Date.now()) throw new Error("Este cupom já venceu.");
  await prisma.cupom_usuario.upsert({
    where: { cupom_id_user_id: { cupom_id: c.id, user_id: userId } },
    create: { cupom_id: c.id, user_id: userId, expira_em: c.fim ?? null },
    update: {},
  });
  return { codigo: c.codigo };
}

// Link de pagamento com cupom virou PAGO: registra o uso no log e marca a carteira do cliente.
export async function registrarUsoCupom(
  codigo: string | null | undefined,
  o: {
    userId?: number | null;
    linkId?: number | null;
    desconto?: number | null;
    moeda?: string | null;
  },
) {
  if (!codigo) return;
  await garantirTabelasCampanha();
  const c = await prisma.cupons.findUnique({ where: { codigo }, select: { id: true } });
  if (!c) return;
  await prisma.cupom_usos.create({
    data: {
      cupom_id: c.id,
      user_id: o.userId ?? null,
      link_id: o.linkId ?? null,
      desconto: Math.max(0, Math.round(Number(o.desconto) || 0)),
      moeda: o.moeda === "BRL" ? "BRL" : "UYU",
    },
  });
  if (o.userId)
    await prisma.cupom_usuario
      .updateMany({
        where: { cupom_id: c.id, user_id: o.userId, usado_em: null },
        data: { usado_em: new Date() },
      })
      .catch(() => {});
}

// Cupons da página /cupones já com o estado da carteira do cliente (guardado/usado).
// userId null = visitante (sem carteira). Inclui cupons só da carteira que ainda valem.
export async function cuponsDoCliente(userId: number | null) {
  await garantirTabelasCampanha();
  const agora = new Date();
  const publicos = await cuponsPublicos();
  const guardados = new Set<number>();
  const usados = new Map<number, number>();
  if (userId) {
    const [carteira, usos] = await Promise.all([
      prisma.cupom_usuario.findMany({ where: { user_id: userId }, include: { cupom: true } }),
      prisma.cupom_usos.groupBy({ by: ["cupom_id"], where: { user_id: userId }, _count: true }),
    ]);
    for (const x of carteira) {
      guardados.add(x.cupom_id);
      // Cupom guardado que não é público (ou saiu da lista): mostra se ainda vale
      const c = x.cupom;
      if (c.ativo && (!c.fim || c.fim > agora) && !publicos.some((p) => p.id === c.id))
        publicos.push(c);
    }
    for (const u of usos) usados.set(u.cupom_id, u._count);
  }
  return publicos.map((c) => {
    const n = usados.get(c.id) ?? 0;
    const limite = c.so_primeira_compra ? 1 : c.por_cliente;
    return { cupom: c, guardado: guardados.has(c.id), usado: limite > 0 && n >= limite };
  });
}
