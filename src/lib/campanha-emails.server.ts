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
  const fase = faseDe(c, agora);
  const restaFim = new Date(c.fim).getTime() - agora.getTime();
  const toques: Toque[] = [];
  if (fase === "PRE") toques.push("PRE");
  if (fase === "BLACK") {
    toques.push("INICIO");
    if (restaFim <= 24 * HORA) toques.push("FIM");
  }
  if (!toques.length) return;

  for (const toque of toques) {
    const chave = chaveToque(c.id, toque);
    if (await prisma.configuracoes.findUnique({ where: { chave } })) continue;
    // Marca antes de enviar: se dois ticks se sobrepuserem, só um cria a campanha
    try {
      await prisma.configuracoes.create({ data: { chave, valor: agora.toISOString() } });
    } catch {
      continue; // outro tick já pegou este toque
    }
    try {
      const { assunto, preheader, conteudo } = conteudoToque(c, toque);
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
}

const temaDe = (c: CampanhaNoAr) =>
  TEMAS.find((t) => t.id === (c.tema === "black" ? "black" : "verde")) ?? TEMAS[0];

// Conteúdo de cada toque, montado a partir da própria campanha (serve para qualquer campanha,
// não só a Black): usa selo/título/subtítulo da config e as peças em destaque da campanha.
function conteudoToque(
  c: CampanhaNoAr,
  toque: Toque,
): { assunto: string; preheader: string; conteudo: ConteudoEmail } {
  const cfg = c.config;
  const tema = temaDe(c);
  const selo = cfg.selo || c.nome;
  const titulo = cfg.titulo || c.nome;
  const sub = cfg.subtitulo || "";
  const link = "/black-friday"; // página da campanha no site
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
