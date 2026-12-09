// Fase 3 — a campanha do site aciona e-mails sozinha ("3 toques, já ligada").
// Quando a campanha ativa entra numa fase, cria e dispara a campanha de e-mail correspondente
// (que aparece em /admin/emails, com stats). Roda no agendador a cada 10 min.
//
// Toques por campanha:
//   PRÉ    → "se viene" (aviso + contagem até o início)
//   INÍCIO → "empezó"   (ofertas da campanha + contagem até o fim)
//   FIM    → "último día" (nas últimas 24h antes do fim)
//
// Blindagem: na primeira execução, os toques da campanha que JÁ está no ar são marcados como
// feitos (sem enviar), para um deploy não disparar um envio em massa inesperado. A partir daí,
// vale para as próximas campanhas e as próximas fases, automaticamente.
import { faseDe } from "./campanha-comum";
import { novoBloco, TEMAS } from "./email-blocos";
import type { CampanhaNoAr } from "./campanha.server";
import type { ConteudoEmail } from "./email-template";

const HORA = 3600_000;
type Toque = "PRE" | "INICIO" | "FIM";
const ROTULO: Record<Toque, string> = {
  PRE: "🔔 Chegando",
  INICIO: "🔥 Começou",
  FIM: "⏰ Último dia",
};

const chaveToque = (id: number, t: Toque) => `campsite_email_${id}_${t}`;
const INICIADO = "campsite_email_iniciado";

export async function processarCampanhaSite() {
  const { resendConfigurado } = await import("./email.server");
  if (!resendConfigurado()) return;
  const { prisma } = await import("./prisma");
  const { campanhaAtiva } = await import("./campanha.server");
  const c = await campanhaAtiva();
  const agora = new Date();

  // Primeira execução: não disparar para a campanha que já está no ar (evita envio no deploy)
  const jaIniciou = await prisma.configuracoes.findUnique({ where: { chave: INICIADO } });
  if (!jaIniciou) {
    await prisma.configuracoes
      .create({ data: { chave: INICIADO, valor: agora.toISOString() } })
      .catch(() => {});
    if (c)
      for (const t of ["PRE", "INICIO", "FIM"] as Toque[])
        await prisma.configuracoes
          .upsert({
            where: { chave: chaveToque(c.id, t) },
            create: { chave: chaveToque(c.id, t), valor: "baseline" },
            update: {},
          })
          .catch(() => {});
    return;
  }

  if (!c) return;
  for (const toque of toquesDaFase(c, agora)) await enviarToque(c, toque, agora, false);
}

// Qual(is) toque(s) valem na fase atual da campanha
function toquesDaFase(c: CampanhaNoAr, agora: Date): Toque[] {
  const fase = faseDe(c, agora);
  const restaFim = new Date(c.fim).getTime() - agora.getTime();
  const toques: Toque[] = [];
  if (fase === "PRE") toques.push("PRE");
  if (fase === "BLACK") {
    toques.push("INICIO");
    if (restaFim <= 24 * HORA) toques.push("FIM");
  }
  return toques;
}

// Botão "Avisar agora" do admin: dispara na hora o toque da fase atual da campanha ativa.
export async function avisarAgora(): Promise<{ ok: boolean; toque?: Toque; motivo?: string }> {
  const { resendConfigurado } = await import("./email.server");
  if (!resendConfigurado())
    return { ok: false, motivo: "O envio de e-mails (Resend) não está configurado." };
  const { campanhaAtiva } = await import("./campanha.server");
  const c = await campanhaAtiva();
  if (!c) return { ok: false, motivo: "Nenhuma campanha ativa e dentro do prazo." };
  const agora = new Date();
  const toque = toquesDaFase(c, agora)[0];
  if (!toque) return { ok: false, motivo: "A campanha ainda não começou (ou já terminou)." };
  await enviarToque(c, toque, agora, true);
  return { ok: true, toque };
}

// Cria a campanha de e-mail de um toque e dispara o envio em segundo plano.
// forcar=false (agendador): só manda se o toque ainda não foi feito. forcar=true (admin): manda já.
async function enviarToque(c: CampanhaNoAr, toque: Toque, agora: Date, forcar: boolean) {
  const { prisma } = await import("./prisma");
  const chave = chaveToque(c.id, toque);
  if (!forcar) {
    if (await prisma.configuracoes.findUnique({ where: { chave } })) return;
    // Marca antes de enviar: se dois ticks se sobrepuserem, só um cria a campanha
    try {
      await prisma.configuracoes.create({ data: { chave, valor: agora.toISOString() } });
    } catch {
      return; // outro tick já pegou este toque
    }
  } else {
    await prisma.configuracoes
      .upsert({
        where: { chave },
        create: { chave, valor: agora.toISOString() },
        update: { valor: agora.toISOString() },
      })
      .catch(() => {});
  }
  try {
    const cupom = await prisma.cupons
      .findFirst({ where: { campanha_id: c.id, ativo: true }, orderBy: { id: "desc" } })
      .catch(() => null);
    const { assunto, preheader, conteudo } = conteudoToque(
      c,
      toque,
      cupom ? { codigo: cupom.codigo, fim: c.fim } : null,
    );
    const camp = await prisma.email_campanhas.create({
      data: {
        nome: `${ROTULO[toque]} · ${c.nome}`.slice(0, 150),
        assunto,
        preheader,
        conteudo: JSON.stringify(conteudo),
        publico: JSON.stringify({ tipo: "todos", departamentos: [], dias: 30 }),
      },
    });
    const { processarCampanha } = await import("./email.server");
    const { SITE_URL } = await import("./site");
    // Em segundo plano: não segura o agendador durante o envio em lotes
    void processarCampanha(camp.id, SITE_URL).catch((e) =>
      console.error("campanha-site: envio", toque, e),
    );
  } catch (e) {
    console.error("campanha-site: criar", toque, e);
  }
}

const temaDe = (c: CampanhaNoAr) =>
  TEMAS.find((t) => t.id === (c.tema === "black" ? "black" : "verde")) ?? TEMAS[0];

// Conteúdo de cada toque, montado a partir da própria campanha (serve para qualquer campanha,
// não só a Black): usa selo/título/subtítulo da config e as peças em destaque da campanha.
function conteudoToque(
  c: CampanhaNoAr,
  toque: Toque,
  cupom: { codigo: string; fim: Date | string } | null,
): { assunto: string; preheader: string; conteudo: ConteudoEmail } {
  const cfg = c.config;
  const tema = temaDe(c);
  const selo = cfg.selo || c.nome;
  const titulo = cfg.titulo || c.nome;
  const sub = cfg.subtitulo || "";
  const link = "/black-friday"; // página da campanha no site
  // Bloco de cupom da campanha (quando há cupom automático): código + validade
  const cupomBlocos = cupom
    ? [
        novoBloco("CUPOM", {
          codigo: cupom.codigo,
          texto: "Tu cupón de la campaña",
          validade: `Válido hasta el ${diaMes(cupom.fim)}`,
          estilo: tema.id === "black" ? "escuro" : "ticket",
          botao: "Usar el cupón",
          link,
        }),
      ]
    : [];
  const base = (blocos: ReturnType<typeof novoBloco>[]): ConteudoEmail => ({
    titulo: "",
    texto: "",
    produtos: [],
    cor: tema.cor,
    tema: { ...tema.tema },
    blocos,
  });

  if (toque === "PRE")
    return {
      assunto: `{{nombre}}, se viene ${selo} en AGRO PARTS`,
      preheader: sub || "Empezó la cuenta regresiva.",
      conteudo: base([
        novoBloco("AVISO", { texto: cfg.barra_pre || `Se viene ${selo}` }),
        novoBloco("HERO", {
          selo,
          titulo,
          texto: sub,
          botao: "Ver adelanto",
          link,
          altura: "alta",
        }),
        novoBloco("CONTAGEM", {
          titulo: cfg.barra_pre || "Falta para la campaña",
          alvo: new Date(c.inicio).toISOString(),
          depois: "¡Ya empezó!",
        }),
        ...cupomBlocos,
        novoBloco("PRODUTOS", {
          titulo: "Adelanto de ofertas",
          fonte: "campanha",
          limite: 6,
          colunas: "2",
        }),
        novoBloco("BOTAO", { texto: "Ver la campaña", link }),
        novoBloco("WHATSAPP"),
      ]),
    };

  if (toque === "INICIO")
    return {
      assunto: `🔥 Empezó ${selo} en AGRO PARTS`,
      preheader: sub || "Descuentos por tiempo limitado.",
      conteudo: base([
        novoBloco("AVISO", { texto: cfg.barra_black || "¡Empezó!" }),
        novoBloco("HERO", {
          selo,
          titulo,
          texto: sub,
          botao: "Ver las ofertas",
          link,
          altura: "alta",
        }),
        novoBloco("CONTAGEM", {
          titulo: "Termina en",
          alvo: new Date(c.fim).toISOString(),
          depois: "La campaña terminó. ¡Gracias!",
        }),
        ...cupomBlocos,
        novoBloco("PRODUTOS", {
          titulo: "Ofertas de la campaña",
          fonte: "campanha",
          limite: 6,
          colunas: "2",
        }),
        novoBloco("BOTAO", { texto: "Ver todas las ofertas", link }),
        novoBloco("WHATSAPP"),
      ]),
    };

  // FIM
  return {
    assunto: `⏰ {{nombre}}, último día de ${selo}`,
    preheader: "Hoy terminan los descuentos.",
    conteudo: base([
      novoBloco("AVISO", { texto: "⏰ ÚLTIMO DÍA" }),
      novoBloco("HERO", {
        selo: "ÚLTIMO DÍA",
        titulo,
        texto: "Hoy terminan los descuentos de la campaña. Aprovechá antes de que termine.",
        botao: "Aprovechar ahora",
        link,
      }),
      novoBloco("CONTAGEM", {
        titulo: "Termina en",
        alvo: new Date(c.fim).toISOString(),
        depois: "La campaña terminó. ¡Gracias!",
      }),
      ...cupomBlocos,
      novoBloco("PRODUTOS", {
        titulo: "Todavía con descuento",
        fonte: "campanha",
        limite: 4,
        colunas: "2",
      }),
      novoBloco("BOTAO", { texto: "Ver las ofertas", link, estilo: "largo" }),
      novoBloco("WHATSAPP"),
    ]),
  };
}

// Data no formato dd/mm/aaaa (para a validade do cupom no e-mail)
function diaMes(d: Date | string): string {
  const x = new Date(d);
  const z = (n: number) => String(n).padStart(2, "0");
  return `${z(x.getDate())}/${z(x.getMonth() + 1)}/${x.getFullYear()}`;
}
