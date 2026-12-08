import { createHmac, timingSafeEqual } from "crypto";
import {
  renderEmail,
  textoEmail,
  personalizar,
  type ConteudoEmail,
  type Publico,
  type DadosRender,
} from "./email-template";
import { PHONE } from "./whatsapp";

// Envio de e-mails pelo Resend (https://resend.com).
// .env / Hostinger:
//   RESEND_API_KEY          chave da API (re_...)
//   EMAIL_REMETENTE         ex.: AGRO PARTS <novedades@agropartsuy.com>  (domínio verificado no Resend)
//   EMAIL_RESPONDER_PARA    opcional: e-mail que recebe as respostas dos clientes
//   EMAIL_ENDERECO          opcional: endereço físico mostrado no rodapé
//   RESEND_WEBHOOK_SECRET   opcional: whsec_... do webhook (aberturas, cliques, rebotes)
// RESEND_API_URL só serve para testes locais (servidor falso); em produção fica o padrão
const API = (process.env.RESEND_API_URL || "https://api.resend.com").replace(/\/+$/, "");

export function resendConfigurado() {
  return !!process.env.RESEND_API_KEY?.trim() && !!process.env.EMAIL_REMETENTE?.trim();
}

export function configEmail() {
  return {
    configurado: resendConfigurado(),
    chave: !!process.env.RESEND_API_KEY?.trim(),
    remetente: process.env.EMAIL_REMETENTE?.trim() || null,
    responderPara: process.env.EMAIL_RESPONDER_PARA?.trim() || null,
    webhook: !!process.env.RESEND_WEBHOOK_SECRET?.trim(),
  };
}

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Mensagem = {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
};

async function chamar(caminho: string, corpo: unknown): Promise<any> {
  for (let tentativa = 0; ; tentativa++) {
    const r = await fetch(API + caminho, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(corpo),
    });
    const j = await r.json().catch(() => ({}));
    // Limite de velocidade do Resend: espera e tenta de novo
    if (r.status === 429 && tentativa < 4) {
      await espera(1500 * (tentativa + 1));
      continue;
    }
    if (!r.ok) throw new Error(j?.message || j?.error || `Resend respondeu ${r.status}`);
    return j;
  }
}

const base = () => ({
  from: process.env.EMAIL_REMETENTE!.trim(),
  ...(process.env.EMAIL_RESPONDER_PARA?.trim() && {
    reply_to: process.env.EMAIL_RESPONDER_PARA.trim(),
  }),
});

export async function enviarUm(m: Mensagem): Promise<string> {
  if (!resendConfigurado())
    throw new Error("Resend não configurado (RESEND_API_KEY e EMAIL_REMETENTE).");
  const j = await chamar("/emails", {
    ...base(),
    to: [m.to],
    subject: m.subject,
    html: m.html,
    text: m.text,
    headers: m.headers,
  });
  return j.id as string;
}

// Até 100 e-mails por chamada. Devolve os ids na mesma ordem.
export async function enviarLote(ms: Mensagem[]): Promise<string[]> {
  const j = await chamar(
    "/emails/batch",
    ms.map((m) => ({
      ...base(),
      to: [m.to],
      subject: m.subject,
      html: m.html,
      text: m.text,
      headers: m.headers,
    })),
  );
  return (j.data ?? []).map((d: any) => d.id as string);
}

// ---------- Descadastro ("darse de baja") ----------
function segredo() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET ausente");
  return s;
}
export function tokenBaixa(userId: number) {
  return createHmac("sha256", segredo()).update(`baja:${userId}`).digest("base64url").slice(0, 24);
}
export function tokenBaixaValido(userId: number, token: string) {
  const a = Buffer.from(tokenBaixa(userId));
  const b = Buffer.from(String(token));
  return a.length === b.length && timingSafeEqual(a, b);
}
export const urlBaixa = (origem: string, userId: number) =>
  `${origem}/baja?u=${userId}&t=${tokenBaixa(userId)}`;
const urlBaixaUmClique = (origem: string, userId: number) =>
  `${origem}/api/public/email-baja?u=${userId}&t=${tokenBaixa(userId)}`;

// Cabeçalhos que fazem o Gmail/Outlook mostrarem o botão "Cancelar inscrição"
export const cabecalhosBaixa = (origem: string, userId: number) => ({
  "List-Unsubscribe": `<${urlBaixaUmClique(origem, userId)}>`,
  "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
});

export function dadosRender(origem: string, extra: Partial<DadosRender> = {}): DadosRender {
  return {
    origem,
    whatsappUrl: `https://api.whatsapp.com/send?phone=${PHONE}&text=${encodeURIComponent("¡Hola! Vi el e-mail de AGRO PARTS y quiero cotizar repuestos.")}`,
    enderecoRodape: process.env.EMAIL_ENDERECO?.trim() || undefined,
    ...extra,
  };
}

export function montarMensagem(
  conteudo: ConteudoEmail,
  assunto: string,
  preheader: string | null,
  origem: string,
  dest: { id?: number; email: string; nome?: string | null },
  campanha?: string,
  extra: Partial<DadosRender> = {},
): Mensagem {
  const d = dadosRender(origem, {
    nome: dest.nome,
    preheader,
    campanha,
    urlBaixa: dest.id ? urlBaixa(origem, dest.id) : null,
    ...extra,
  });
  return {
    to: dest.email,
    subject: personalizar(assunto, dest.nome),
    html: renderEmail(conteudo, d),
    text: textoEmail(conteudo, d),
    headers: dest.id ? cabecalhosBaixa(origem, dest.id) : undefined,
  };
}

// ---------- Colunas novas (produção: a tabela já existe) ----------
let colunas: Promise<void> | null = null;
export function garantirColunasEmail() {
  colunas ??= (async () => {
    const { prisma } = await import("./prisma");
    const tem = await prisma.$queryRaw<Array<{ c: string }>>`
      SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'email_campanhas'`;
    if (tem.length && !tem.some((x) => x.c === "agendado_para"))
      await prisma.$executeRawUnsafe(
        "ALTER TABLE `email_campanhas` ADD COLUMN `agendado_para` DATETIME(3) NULL AFTER `enviado_em`",
      );
    // Peças e cupom de cada envio (automação «peças vistas sem orçamento»)
    const env = await prisma.$queryRaw<Array<{ c: string }>>`
      SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'email_envios'`;
    if (env.length && !env.some((x) => x.c === "produtos"))
      await prisma.$executeRawUnsafe("ALTER TABLE `email_envios` ADD COLUMN `produtos` TEXT NULL");
    if (env.length && !env.some((x) => x.c === "cupom"))
      await prisma.$executeRawUnsafe(
        "ALTER TABLE `email_envios` ADD COLUMN `cupom` VARCHAR(40) NULL",
      );
  })().catch((e) => {
    colunas = null;
    throw e;
  });
  return colunas;
}

// Variáveis de cada cliente nos e-mails por blocos
export const varsCliente = (u: { departamento?: string | null; cupom?: string | null }) => ({
  departamento: u.departamento ?? "",
  mi_cupon: u.cupom ?? "",
});

// ---------- Público das campanhas ----------
export async function destinatarios(p: Publico) {
  const { prisma } = await import("./prisma");
  const desde = new Date(Date.now() - Math.max(1, Number(p.dias) || 30) * 86400000);
  const where: any = { role: { not: "ADMIN" }, recebe_emails: true };
  if (p.tipo === "departamentos")
    where.departamento = { in: p.departamentos?.length ? p.departamentos : ["-"] };
  if (p.tipo === "carrinho") where.carrinhos = { some: { updated_at: { gte: desde } } };
  if (p.tipo === "catalogos") where.downloads = { some: { created_at: { gte: desde } } };
  if (p.tipo === "recentes") where.created_at = { gte: desde };
  if (p.tipo === "inativos") where.OR = [{ ultimo_login: null }, { ultimo_login: { lt: desde } }];
  if (p.tipo === "ids")
    where.id = { in: (p.ids ?? []).map(Number).filter(Boolean).slice(0, 20000) };
  if (p.tipo === "remarketing") {
    const { idsSegmento } = await import("./email-marketing.server");
    const o = p.origem ?? {};
    const ids =
      (o.campanha || o.automacao) && p.etapa
        ? await idsSegmento({ campanha: o.campanha, automacao: o.automacao }, p.etapa)
        : [];
    where.id = { in: ids.length ? ids : [-1] };
  }
  const rows = await prisma.users.findMany({
    where,
    select: { id: true, email: true, nome_completo: true, cupom: true, departamento: true },
    orderBy: { id: "asc" },
  });
  // Só e-mails com formato válido
  return rows.filter((r) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email));
}

// ---------- Envio de campanha (em segundo plano, em lotes de 100) ----------
const rodando = new Set<number>();
export const campanhaRodando = (id: number) => rodando.has(id);

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

export async function processarCampanha(id: number, origem: string) {
  if (rodando.has(id)) return;
  rodando.add(id);
  const { prisma } = await import("./prisma");
  try {
    await garantirColunasEmail();
    const c = await prisma.email_campanhas.findUnique({ where: { id } });
    if (!c) return;
    const conteudo = JSON.parse(c.conteudo) as ConteudoEmail;
    // Blocos de produtos: escolhidos e com preço uma vez só, na hora do envio
    const { resolverProdutosBlocos } = await import("./email-blocos.server");
    const produtosBloco = conteudo.blocos?.length
      ? await resolverProdutosBlocos(conteudo.blocos)
      : undefined;
    const agora = Date.now();
    // Anúncio por e-mail (rodízio por cliente); a campanha pode desligar em "semAnuncio"
    const mk = await import("./email-marketing.server");
    const anuncios = conteudo.semAnuncio ? [] : await mk.anunciosAtivos("CAMPANHA");
    const publico = JSON.parse(c.publico) as Publico;
    const lista = await destinatarios(publico);
    // Quem já recebeu esta campanha não recebe de novo (permite retomar ou mandar aos novos)
    const ja = new Set(
      (
        await prisma.email_envios.findMany({
          where: { campanha_id: id, status: { not: "FALHA" } },
          select: { user_id: true },
        })
      ).map((e) => e.user_id),
    );
    const pendentes = lista.filter((u) => !ja.has(u.id));
    await prisma.email_campanhas.update({
      where: { id },
      data: {
        status: "ENVIANDO",
        agendado_para: null,
        erro: null,
        total: ja.size + pendentes.length,
        enviados: ja.size,
        falhas: 0,
      },
    });
    const tag = slug(c.nome) || `campanha-${id}`;
    for (let i = 0; i < pendentes.length; i += 100) {
      const lote = pendentes.slice(i, i + 100);
      const escolhidos = lote.map((u) => mk.escolherAnuncio(anuncios, u.id));
      const msgs = lote.map((u, k) =>
        montarMensagem(
          conteudo,
          c.assunto,
          c.preheader,
          origem,
          { id: u.id, email: u.email, nome: u.nome_completo },
          tag,
          { produtosBloco, agora, vars: varsCliente(u), anuncio: escolhidos[k] },
        ),
      );
      try {
        const ids = await enviarLote(msgs);
        await prisma.email_envios.createMany({
          data: lote.map((u, k) => ({
            campanha_id: id,
            user_id: u.id,
            email: u.email,
            tipo: "CAMPANHA",
            status: "ENVIADO",
            resend_id: ids[k] ?? null,
          })),
        });
        await mk
          .registrarExibicoes(
            lote.flatMap((u, k) =>
              escolhidos[k]
                ? [
                    {
                      anuncio_id: escolhidos[k]!.id,
                      resend_id: ids[k] ?? null,
                      user_id: u.id,
                      origem: "CAMPANHA" as const,
                    },
                  ]
                : [],
            ),
          )
          .catch((e) => console.error("exibições do anúncio", e));
        await prisma.email_campanhas.update({
          where: { id },
          data: { enviados: { increment: lote.length } },
        });
      } catch (e: any) {
        await prisma.email_envios.createMany({
          data: lote.map((u) => ({
            campanha_id: id,
            user_id: u.id,
            email: u.email,
            tipo: "CAMPANHA",
            status: "FALHA",
            erro: String(e?.message ?? e).slice(0, 500),
          })),
        });
        await prisma.email_campanhas.update({
          where: { id },
          data: { falhas: { increment: lote.length }, erro: String(e?.message ?? e).slice(0, 500) },
        });
      }
      await espera(600); // respeita o limite de 2 chamadas por segundo do Resend
    }
    await prisma.email_campanhas.update({
      where: { id },
      data: { status: "ENVIADA", enviado_em: new Date() },
    });
  } catch (e: any) {
    console.error("campanha", id, e);
    await prisma.email_campanhas
      .update({
        where: { id },
        data: { status: "ERRO", erro: String(e?.message ?? e).slice(0, 500) },
      })
      .catch(() => {});
  } finally {
    rodando.delete(id);
  }
}

// ---------- Teste A/B de assunto (campanhas) ----------
// Manda dois assuntos para uma fração da lista, espera algumas horas e envia o
// assunto vencedor (mais aberturas) ao resto. O estado fica no JSON do conteúdo
// (conteudo.ab), sem mexer no schema. A coluna «chave» marca o braço: A, B ou W.
function embaralhar<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type ClienteEnvio = {
  id: number;
  email: string;
  nome_completo: string;
  departamento?: string | null;
  cupom?: string | null;
} & Record<string, any>;

// Envia um conjunto de clientes com um assunto fixo, marcando cada envio com «chave».
async function enviarBracoCampanha(opts: {
  id: number;
  origem: string;
  conteudo: ConteudoEmail;
  assunto: string;
  preheader: string | null;
  tag: string;
  chave: string;
  lista: ClienteEnvio[];
  produtosBloco: any;
  anuncios: any[];
}) {
  const { prisma } = await import("./prisma");
  const mk = await import("./email-marketing.server");
  const { id, origem, conteudo, assunto, preheader, tag, chave, lista, produtosBloco, anuncios } =
    opts;
  for (let i = 0; i < lista.length; i += 100) {
    const lote = lista.slice(i, i + 100);
    const escolhidos = lote.map((u) => mk.escolherAnuncio(anuncios, u.id));
    const msgs = lote.map((u, k) =>
      montarMensagem(
        conteudo,
        assunto,
        preheader,
        origem,
        { id: u.id, email: u.email, nome: u.nome_completo },
        tag,
        { produtosBloco, agora: Date.now(), vars: varsCliente(u), anuncio: escolhidos[k] },
      ),
    );
    try {
      const ids = await enviarLote(msgs);
      await prisma.email_envios.createMany({
        data: lote.map((u, k) => ({
          campanha_id: id,
          user_id: u.id,
          email: u.email,
          tipo: "CAMPANHA",
          chave,
          status: "ENVIADO",
          resend_id: ids[k] ?? null,
        })),
      });
      await mk
        .registrarExibicoes(
          lote.flatMap((u, k) =>
            escolhidos[k]
              ? [
                  {
                    anuncio_id: escolhidos[k]!.id,
                    resend_id: ids[k] ?? null,
                    user_id: u.id,
                    origem: "CAMPANHA" as const,
                  },
                ]
              : [],
          ),
        )
        .catch((e) => console.error("exibições do anúncio", e));
      await prisma.email_campanhas.update({
        where: { id },
        data: { enviados: { increment: lote.length } },
      });
    } catch (e: any) {
      await prisma.email_envios.createMany({
        data: lote.map((u) => ({
          campanha_id: id,
          user_id: u.id,
          email: u.email,
          tipo: "CAMPANHA",
          chave,
          status: "FALHA",
          erro: String(e?.message ?? e).slice(0, 500),
        })),
      });
      await prisma.email_campanhas.update({
        where: { id },
        data: { falhas: { increment: lote.length }, erro: String(e?.message ?? e).slice(0, 500) },
      });
    }
    await espera(600); // respeita o limite de 2 chamadas por segundo do Resend
  }
}

// Fase 1 do A/B: envia os dois assuntos a uma fração da lista.
export async function iniciarTesteAB(id: number, origem: string) {
  if (rodando.has(id)) return;
  rodando.add(id);
  const { prisma } = await import("./prisma");
  try {
    await garantirColunasEmail();
    const c = await prisma.email_campanhas.findUnique({ where: { id } });
    if (!c) return;
    const conteudo = JSON.parse(c.conteudo) as ConteudoEmail;
    const ab = conteudo.ab;
    // Sem 2º assunto não há teste: envia normalmente.
    if (!ab?.assuntoB?.trim()) {
      rodando.delete(id);
      return processarCampanha(id, origem);
    }
    const { resolverProdutosBlocos } = await import("./email-blocos.server");
    const produtosBloco = conteudo.blocos?.length
      ? await resolverProdutosBlocos(conteudo.blocos)
      : undefined;
    const mk = await import("./email-marketing.server");
    const anuncios = conteudo.semAnuncio ? [] : await mk.anunciosAtivos("CAMPANHA");
    const publico = JSON.parse(c.publico) as Publico;
    const lista = await destinatarios(publico);
    const ja = new Set(
      (
        await prisma.email_envios.findMany({
          where: { campanha_id: id, status: { not: "FALHA" } },
          select: { user_id: true },
        })
      ).map((e) => e.user_id),
    );
    const pendentes = embaralhar(lista.filter((u) => !ja.has(u.id)));
    const fracao = Math.min(60, Math.max(10, Math.round(ab.fracaoPct ?? 20)));
    const nTeste = Math.floor((pendentes.length * fracao) / 100);
    // Lista pequena: o teste não ajuda; manda tudo com o assunto principal.
    if (pendentes.length < 20 || nTeste < 2) {
      rodando.delete(id);
      return processarCampanha(id, origem);
    }
    const metade = Math.floor(nTeste / 2);
    const bracoA = pendentes.slice(0, metade);
    const bracoB = pendentes.slice(metade, metade * 2);
    const tag = slug(c.nome) || `campanha-${id}`;
    await prisma.email_campanhas.update({
      where: { id },
      data: {
        status: "TESTANDO",
        agendado_para: null,
        erro: null,
        total: ja.size + pendentes.length,
        enviados: ja.size,
        falhas: 0,
      },
    });
    await enviarBracoCampanha({
      id,
      origem,
      conteudo,
      assunto: c.assunto,
      preheader: c.preheader,
      tag,
      chave: "A",
      lista: bracoA,
      produtosBloco,
      anuncios,
    });
    await enviarBracoCampanha({
      id,
      origem,
      conteudo,
      assunto: ab.assuntoB,
      preheader: c.preheader,
      tag,
      chave: "B",
      lista: bracoB,
      produtosBloco,
      anuncios,
    });
    // Marca quando o teste saiu; o agendador decide o vencedor depois das horas.
    conteudo.ab = { ...ab, testadoEm: new Date().toISOString() };
    await prisma.email_campanhas.update({
      where: { id },
      data: { conteudo: JSON.stringify(conteudo) },
    });
  } catch (e: any) {
    console.error("teste A/B", id, e);
    await prisma.email_campanhas
      .update({
        where: { id },
        data: { status: "ERRO", erro: String(e?.message ?? e).slice(0, 500) },
      })
      .catch(() => {});
  } finally {
    rodando.delete(id);
  }
}

// Fase 2 do A/B (o agendador chama a cada 10 min): fecha os testes cujas horas
// já passaram, escolhe o assunto com mais aberturas e envia ao resto da lista.
export async function continuarTestesAB() {
  if (!resendConfigurado()) return;
  await garantirColunasEmail();
  const { prisma } = await import("./prisma");
  const { SITE_URL } = await import("./site");
  const testando = await prisma.email_campanhas.findMany({ where: { status: "TESTANDO" } });
  for (const c of testando) {
    if (rodando.has(c.id)) continue;
    let conteudo: ConteudoEmail;
    try {
      conteudo = JSON.parse(c.conteudo) as ConteudoEmail;
    } catch {
      continue;
    }
    const ab = conteudo.ab;
    if (!ab?.testadoEm) continue;
    const horas = Math.min(48, Math.max(1, Math.round(ab.horas ?? 4)));
    const pronto = Date.now() - new Date(ab.testadoEm).getTime() >= horas * 3600_000;
    if (!pronto) continue;
    rodando.add(c.id);
    try {
      // Aberturas de cada braço (o webhook do Resend preenche aberto_em).
      const [envA, abrA, envB, abrB] = await Promise.all([
        prisma.email_envios.count({ where: { campanha_id: c.id, chave: "A" } }),
        prisma.email_envios.count({
          where: { campanha_id: c.id, chave: "A", aberto_em: { not: null } },
        }),
        prisma.email_envios.count({ where: { campanha_id: c.id, chave: "B" } }),
        prisma.email_envios.count({
          where: { campanha_id: c.id, chave: "B", aberto_em: { not: null } },
        }),
      ]);
      const taxaA = envA ? abrA / envA : 0;
      const taxaB = envB ? abrB / envB : 0;
      const vencedor: "A" | "B" = taxaB > taxaA ? "B" : "A"; // empate fica com o original (A)
      const assunto = vencedor === "B" ? ab.assuntoB || c.assunto : c.assunto;
      const { resolverProdutosBlocos } = await import("./email-blocos.server");
      const produtosBloco = conteudo.blocos?.length
        ? await resolverProdutosBlocos(conteudo.blocos)
        : undefined;
      const mk = await import("./email-marketing.server");
      const anuncios = conteudo.semAnuncio ? [] : await mk.anunciosAtivos("CAMPANHA");
      const publico = JSON.parse(c.publico) as Publico;
      const lista = await destinatarios(publico);
      // Resto da lista: quem ainda não recebeu nada desta campanha (os braços já têm envio).
      const ja = new Set(
        (
          await prisma.email_envios.findMany({
            where: { campanha_id: c.id, status: { not: "FALHA" } },
            select: { user_id: true },
          })
        ).map((e) => e.user_id),
      );
      const resto = lista.filter((u) => !ja.has(u.id));
      const tag = slug(c.nome) || `campanha-${c.id}`;
      await enviarBracoCampanha({
        id: c.id,
        origem: SITE_URL,
        conteudo,
        assunto,
        preheader: c.preheader,
        tag,
        chave: "W",
        lista: resto,
        produtosBloco,
        anuncios,
      });
      conteudo.ab = { ...ab, vencedor };
      await prisma.email_campanhas.update({
        where: { id: c.id },
        data: { status: "ENVIADA", enviado_em: new Date(), conteudo: JSON.stringify(conteudo) },
      });
    } catch (e: any) {
      console.error("fechar teste A/B", c.id, e);
      await prisma.email_campanhas
        .update({
          where: { id: c.id },
          data: { status: "ERRO", erro: String(e?.message ?? e).slice(0, 500) },
        })
        .catch(() => {});
    } finally {
      rodando.delete(c.id);
    }
  }
}

// Campanhas agendadas que chegaram na hora (o agendador chama a cada 10 min)
export async function dispararAgendadas() {
  if (!resendConfigurado()) return;
  await garantirColunasEmail();
  const { prisma } = await import("./prisma");
  const { SITE_URL } = await import("./site");
  const prontas = await prisma.email_campanhas.findMany({
    where: { status: "AGENDADA", agendado_para: { lte: new Date() } },
    select: { id: true, conteudo: true },
  });
  for (const p of prontas) {
    let temAB = false;
    try {
      temAB = !!(JSON.parse(p.conteudo) as ConteudoEmail)?.ab?.assuntoB?.trim();
    } catch {
      temAB = false;
    }
    if (temAB) await iniciarTesteAB(p.id, SITE_URL);
    else await processarCampanha(p.id, SITE_URL);
  }
}

// ---------- Webhook do Resend (assinatura Svix) ----------
export function webhookValido(corpo: string, h: Headers): boolean {
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();
  if (!secret) return false;
  const id = h.get("svix-id"),
    ts = h.get("svix-timestamp"),
    assinaturas = h.get("svix-signature");
  if (!id || !ts || !assinaturas) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const chave = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const esperado = createHmac("sha256", chave).update(`${id}.${ts}.${corpo}`).digest("base64");
  return assinaturas.split(" ").some((s) => {
    const v = s.split(",")[1] ?? "";
    return v.length === esperado.length && timingSafeEqual(Buffer.from(v), Buffer.from(esperado));
  });
}

const ORDEM = ["ENVIADO", "ENTREGUE", "ABERTO", "CLICADO"];
export async function registrarEventoWebhook(ev: { type?: string; data?: any }) {
  const { prisma } = await import("./prisma");
  const resendId = ev.data?.email_id;
  if (!resendId || !ev.type) return;
  const envio = await prisma.email_envios.findFirst({ where: { resend_id: resendId } });
  if (!envio) return;
  const agora = new Date();
  const novo: Record<string, string> = {
    "email.delivered": "ENTREGUE",
    "email.opened": "ABERTO",
    "email.clicked": "CLICADO",
    "email.bounced": "REBOTADO",
    "email.complained": "QUEIXA",
  };
  const st = novo[ev.type];
  if (!st) return;
  // Cada clique fica gravado com o link e o aparelho (análise, funil e anúncios)
  if (st === "CLICADO" && ev.data?.click?.link) {
    const { registrarClique } = await import("./email-marketing.server");
    await registrarClique(envio, String(ev.data.click.link), ev.data.click.userAgent ?? null).catch(
      (e) => console.error("clique do e-mail", e),
    );
  }
  const data: any = {};
  if (st === "ABERTO" && !envio.aberto_em) data.aberto_em = agora;
  if (st === "CLICADO") {
    if (!envio.clicado_em) data.clicado_em = agora;
    if (!envio.aberto_em) data.aberto_em = agora;
  }
  // Status só avança (aberto não volta para entregue); rebote/queixa sempre vale
  if (st === "REBOTADO" || st === "QUEIXA" || ORDEM.indexOf(st) > ORDEM.indexOf(envio.status))
    data.status = st;
  if (Object.keys(data).length) await prisma.email_envios.update({ where: { id: envio.id }, data });
  // Quem reclamou de spam ou tem e-mail inexistente não recebe mais campanhas
  if (st === "QUEIXA" || st === "REBOTADO") {
    await prisma.users.updateMany({
      where: { email: envio.email },
      data: { recebe_emails: false },
    });
  }
}
