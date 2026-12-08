// Fase 5 — melhor horário de envio. Aprende, das aberturas reais (horário de Montevidéu, UTC-3),
// as horas/dias de pico e diz se "agora" é um bom momento para um envio em massa não urgente.
// Cacheia 6h. Usado pela automação de Ofertas para disparar nos horários de maior abertura.
const HORA = 3600_000;
const DIA = 24 * HORA;
const MIN_AMOSTRA = 40; // abaixo disso, usa a janela comercial padrão
// Janela comercial padrão (horas de Montevidéu) enquanto não há dados suficientes
const JANELA_PADRAO = [9, 10, 11, 12, 15, 16, 17, 18, 19, 20];

export type HorarioEnvio = {
  horas: number[]; // aberturas por hora (0-23, Montevidéu)
  semana: number[]; // aberturas por dia da semana (0=domingo)
  janela: number[]; // horas consideradas "boas" para enviar
  melhorHora: number | null;
  melhorDia: number | null;
  amostra: number; // nº de aberturas analisadas
  aprendido: boolean; // true = baseado em dados; false = janela padrão
};

let cache: { em: number; dados: HorarioEnvio } | null = null;

const vazio = (): HorarioEnvio => ({
  horas: Array(24).fill(0),
  semana: Array(7).fill(0),
  janela: JANELA_PADRAO,
  melhorHora: null,
  melhorDia: null,
  amostra: 0,
  aprendido: false,
});

async function aprender(): Promise<HorarioEnvio> {
  const { prisma } = await import("./prisma");
  const rows = await prisma.email_envios.findMany({
    where: { aberto_em: { gte: new Date(Date.now() - 90 * DIA) } },
    select: { aberto_em: true },
    take: 60000,
  });
  const horas = Array(24).fill(0);
  const semana = Array(7).fill(0);
  for (const r of rows) {
    if (!r.aberto_em) continue;
    const d = new Date(r.aberto_em.getTime() - 3 * HORA); // Montevidéu (UTC-3)
    horas[d.getUTCHours()]++;
    semana[d.getUTCDay()]++;
  }
  const amostra = rows.length;
  const aprendido = amostra >= MIN_AMOSTRA;
  const maxH = Math.max(0, ...horas);
  const maxD = Math.max(0, ...semana);
  // Boa janela: horas com pelo menos metade do pico (sempre inclui a melhor hora)
  const janela =
    aprendido && maxH > 0
      ? horas.map((n, h) => (n >= maxH * 0.5 ? h : -1)).filter((h) => h >= 0)
      : JANELA_PADRAO;
  return {
    horas,
    semana,
    janela,
    melhorHora: maxH > 0 ? horas.indexOf(maxH) : null,
    melhorDia: maxD > 0 ? semana.indexOf(maxD) : null,
    amostra,
    aprendido,
  };
}

export async function melhorHorario(): Promise<HorarioEnvio> {
  if (cache && Date.now() - cache.em < 6 * HORA) return cache.dados;
  const dados = await aprender().catch((e) => {
    console.error("melhorHorario:", e);
    return vazio();
  });
  cache = { em: Date.now(), dados };
  return dados;
}

// Agora é um bom momento para um envio em massa não urgente (ofertas, reengajamento)?
export async function bomMomentoEnvio(agora = Date.now()): Promise<boolean> {
  const { janela } = await melhorHorario();
  if (!janela.length) return true; // sem janela definida: não segura
  const horaUY = new Date(agora - 3 * HORA).getUTCHours();
  return janela.includes(horaUY);
}
