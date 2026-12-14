import { createFileRoute, notFound, redirect, Link } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { comPrefixo, tr, type Idioma } from "@/lib/idioma";
import { cidadePorSlug, cidadesDoIdioma, type CidadeClima } from "@/lib/clima-cidades";
import { climaCidade, type ClimaResultado, type ClimaOk } from "@/lib/clima";
import { SiteHeader } from "@/components/SiteHeader";
import { PainelClima } from "./clima";
import { MapPin, CloudSun, ArrowRight } from "lucide-react";

// Nomes dos estados (BR) para títulos e texto.
const UF_NOME: Record<string, string> = {
  RS: "Rio Grande do Sul",
  SC: "Santa Catarina",
  PR: "Paraná",
  SP: "São Paulo",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  GO: "Goiás",
  PI: "Piauí",
  BA: "Bahia",
  MA: "Maranhão",
  TO: "Tocantins",
  PE: "Pernambuco",
  CE: "Ceará",
  RN: "Rio Grande do Norte",
  PB: "Paraíba",
  SE: "Sergipe",
  AL: "Alagoas",
  MG: "Minas Gerais",
};

const rotulo = (c: CidadeClima) => (c.pais === "BR" ? `${c.nome} (${c.uf})` : c.nome);

const tituloCidade = (c: CidadeClima) =>
  c.idioma === "pt"
    ? `Clima em ${c.nome} (${c.uf}) hoje e 7 dias — previsão agrícola | AGRO PARTS`
    : `Clima en ${c.nome} hoy y 7 días — pronóstico agrícola | AGRO PARTS`;

function descricaoCidade(c: CidadeClima, clima: ClimaResultado) {
  const hoje = clima.ok ? clima.dias[0] : null;
  if (c.idioma === "pt") {
    const t = hoje ? `Hoje ${hoje.min}° a ${hoje.max}°, chuva ${hoje.chuva} mm. ` : "";
    return `Previsão do tempo em ${c.nome} (${UF_NOME[c.uf] ?? c.uf}): ${t}7 dias de temperatura, chuva, vento, geada e janela para pulverizar. Clima agrícola para o produtor de ${c.nome}.`;
  }
  const t = hoje ? `Hoy ${hoje.min}° a ${hoje.max}°, lluvia ${hoje.chuva} mm. ` : "";
  return `Pronóstico del tiempo en ${c.nome}, Uruguay: ${t}7 días de temperatura, lluvia, viento, heladas y ventana para pulverizar. Clima agrícola para el productor de ${c.nome}.`;
}

export const Route = createFileRoute("/clima_/$ciudad")({
  loader: async ({ params, context }) => {
    const cidade = cidadePorSlug(params.ciudad);
    if (!cidade) throw notFound();
    const idioma: Idioma = (context as { idioma?: Idioma } | undefined)?.idioma ?? "es";
    if (cidade.idioma !== idioma)
      throw redirect({ href: comPrefixo(`/clima/${cidade.slug}`, cidade.idioma), statusCode: 301 });
    const clima = await climaCidade({ data: { slug: cidade.slug } }).catch(
      () => ({ ok: false, erro: "falha" }) as ClimaResultado,
    );
    return { cidade, clima };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {};
    const { cidade, clima } = loaderData;
    const url = `${SITE_URL}${comPrefixo(`/clima/${params.ciudad}`, cidade.idioma)}`;
    const titulo = tituloCidade(cidade);
    const desc = descricaoCidade(cidade, clima);
    const faqs = perguntas(cidade);
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:url", content: url },
        { property: "og:title", content: titulo },
        { property: "og:description", content: desc },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.p,
              acceptedAnswer: { "@type": "Answer", text: f.r },
            })),
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Clima",
                item: `${SITE_URL}${comPrefixo("/clima", cidade.idioma)}`,
              },
              { "@type": "ListItem", position: 2, name: rotulo(cidade), item: url },
            ],
          }),
        },
      ],
    };
  },
  component: PaginaClimaCidade,
});

// Resumo textual único da semana (conteúdo próprio por cidade, a partir da previsão).
function resumoSemana(c: CidadeClima, clima: ClimaResultado): string {
  if (!clima.ok || !clima.dias.length) return "";
  const dias = clima.dias;
  const minS = Math.min(...dias.map((d) => d.min));
  const maxS = Math.max(...dias.map((d) => d.max));
  const chuvaS = Math.round(dias.reduce((s, d) => s + d.chuva, 0) * 10) / 10;
  const diasChuva = dias.filter((d) => d.chuva >= 1).length;
  const geada = dias.some((d) => d.min <= 3);
  if (c.idioma === "pt") {
    const d = diasChuva === 1 ? "dia" : "dias";
    return `Nos próximos 7 dias em ${c.nome} (${UF_NOME[c.uf] ?? c.uf}), a temperatura varia de ${minS}° a ${maxS}°, com cerca de ${chuvaS} mm de chuva em ${diasChuva} ${d}.${geada ? " Há risco de geada no período — proteja a lavoura." : ""} Veja abaixo a previsão hora a hora, o mapa do clima e a melhor janela para pulverizar.`;
  }
  const d = diasChuva === 1 ? "día" : "días";
  return `En los próximos 7 días en ${c.nome}, la temperatura va de ${minS}° a ${maxS}°, con unos ${chuvaS} mm de lluvia en ${diasChuva} ${d}.${geada ? " Hay riesgo de helada en el período — protegé el cultivo." : ""} Abajo tenés el pronóstico hora a hora, el mapa del clima y la mejor ventana para pulverizar.`;
}

function perguntas(c: CidadeClima) {
  const onde = rotulo(c);
  if (c.idioma === "pt")
    return [
      {
        p: `Vai chover em ${c.nome} esta semana?`,
        r: `Mostramos a chuva prevista para ${onde} dia a dia e por hora, com a probabilidade e os milímetros, além do acumulado dos próximos 7 dias.`,
      },
      {
        p: `Qual é a melhor hora para pulverizar em ${c.nome}?`,
        r: `A página indica a janela de pulverização em ${c.nome}: horários diurnos com vento leve (3–15 km/h) e sem chuva, ideais para a aplicação.`,
      },
      {
        p: `Tem risco de geada em ${c.nome}?`,
        r: `Sim, avisamos quando a mínima prevista para ${c.nome} fica igual ou abaixo de 3 °C nos próximos dias, para você proteger a lavoura.`,
      },
    ];
  return [
    {
      p: `¿Va a llover en ${c.nome} esta semana?`,
      r: `Mostramos la lluvia prevista para ${c.nome} día a día y por hora, con la probabilidad y los milímetros, además del acumulado de los próximos 7 días.`,
    },
    {
      p: `¿Cuál es la mejor hora para pulverizar en ${c.nome}?`,
      r: `La página marca la ventana de pulverización en ${c.nome}: horas del día con viento suave (3–15 km/h) y sin lluvia, ideales para la aplicación.`,
    },
    {
      p: `¿Hay riesgo de helada en ${c.nome}?`,
      r: `Sí, avisamos cuando la mínima prevista para ${c.nome} queda en 3 °C o menos en los próximos días, para proteger el cultivo.`,
    },
  ];
}

function PaginaClimaCidade() {
  const { cidade, clima } = Route.useLoaderData();
  const idioma = cidade.idioma;
  const t = (es: string, pt: string) => tr(idioma, es, pt);
  const faqs = perguntas(cidade);

  // Outras cidades do mesmo estado (BR) ou país (UY), para links internos.
  const vizinhas = cidadesDoIdioma(idioma)
    .filter((c) => c.slug !== cidade.slug && (cidade.pais === "UY" || c.uf === cidade.uf))
    .slice(0, 10);

  return (
    <div className="min-h-screen bg-zinc-100">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-3 py-5 md:px-4 md:py-8">
        <nav className="mb-2 text-xs text-zinc-400">
          <Link to="/clima" className="hover:text-zinc-600">
            {t("Clima", "Clima")}
          </Link>{" "}
          / <span className="text-zinc-600">{rotulo(cidade)}</span>
        </nav>
        <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-zinc-900 md:text-3xl">
          <CloudSun className="h-7 w-7 text-primary" />
          {t(`Clima en ${cidade.nome}`, `Clima em ${cidade.nome}`)}
          {cidade.pais === "BR" && (
            <span className="text-base font-bold text-zinc-400">{cidade.uf}</span>
          )}
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-zinc-500">
          {t(
            `Pronóstico de 7 días para ${cidade.nome}: temperatura, lluvia por hora, viento, heladas y la mejor ventana para pulverizar. Pensado para el productor agrícola.`,
            `Previsão de 7 dias para ${cidade.nome} (${UF_NOME[cidade.uf] ?? cidade.uf}): temperatura, chuva por hora, vento, geada e a melhor janela para pulverizar. Feito para o produtor rural.`,
          )}
        </p>
        {resumoSemana(cidade, clima) && (
          <p className="mt-2 max-w-3xl rounded-xl bg-white p-3 text-sm text-zinc-700 shadow-sm">
            {resumoSemana(cidade, clima)}
          </p>
        )}

        <div className="mt-5">
          {!clima.ok ? (
            <div className="rounded-2xl bg-white p-10 text-center text-zinc-500 shadow-sm">
              {t(
                "No pudimos cargar el clima ahora. Probá de nuevo en unos minutos.",
                "Não foi possível carregar o clima agora. Tente de novo em alguns minutos.",
              )}
            </div>
          ) : (
            <PainelClima clima={clima as ClimaOk} idioma={idioma} nomeLocal={rotulo(cidade)} />
          )}
        </div>

        {/* Outras cidades (links internos) */}
        {vizinhas.length > 0 && (
          <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-zinc-500">
              <MapPin className="h-4 w-4" />
              {cidade.pais === "BR"
                ? t(
                    `Clima en otras ciudades de ${cidade.uf}`,
                    `Clima em outras cidades de ${cidade.uf}`,
                  )
                : t("Clima en otras ciudades de Uruguay", "Clima em outras cidades do Uruguai")}
            </h2>
            <div className="flex flex-wrap gap-2">
              {vizinhas.map((c) => (
                <Link
                  key={c.slug}
                  to="/clima/$ciudad"
                  params={{ ciudad: c.slug }}
                  className="rounded-full bg-zinc-100 px-3 py-1.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-200"
                >
                  {c.nome}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FAQ (SEO) */}
        <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-zinc-500">
            {t("Preguntas frecuentes", "Perguntas frequentes")}
          </h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <div key={f.p}>
                <p className="font-bold text-zinc-800">{f.p}</p>
                <p className="text-sm text-zinc-600">{f.r}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA loja */}
        <section className="mt-6 rounded-2xl bg-primary p-5 text-center text-white shadow-sm">
          <p className="text-lg font-black">
            {t(
              "¿Necesitás repuestos para tu maquinaria?",
              "Precisa de peças para o seu maquinário?",
            )}
          </p>
          <p className="mb-3 text-sm text-white/85">
            {t(
              `Somos distribuidores de repuestos agrícolas. Cotizá para ${cidade.nome} por WhatsApp.`,
              `Somos distribuidora de peças agrícolas. Peça orçamento para ${cidade.nome} pelo WhatsApp.`,
            )}
          </p>
          <Link
            to="/loja"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-primary transition hover:bg-zinc-100"
          >
            {t("Ver repuestos", "Ver peças")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}
