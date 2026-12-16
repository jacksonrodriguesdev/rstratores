// Componente genérico das páginas de SEO por marca de trator (engine em src/lib/marca-seo.ts).
// Bilíngue: es (Uruguai) e pt (Rio Grande do Sul / Brasil) — o idioma vem de useT(). Facetas: hub,
// série, modelo, componente e manutenção. Links internos são montados por string a partir de
// config.slug (/repuestos-<slug>/...) e passam por href() para ganhar o prefixo /pt no português.
import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Tractor,
  MessageCircle,
  MapPin,
  Boxes,
  Wrench,
  Layers,
  BookOpen,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { useT } from "@/lib/idioma";
import { whatsappContactUrl } from "@/lib/whatsapp";
import { LOCAIS_SEO } from "@/lib/locais-seo";
import { nomeLegivel } from "@/lib/descricao-peca";
import { nomePeca } from "@/lib/pecas-es";
import { CIUDADES_POLO, CIDADES_POLO_RS } from "@/lib/seo-estandar";
import {
  contarSistemaM,
  urlLojaMarca,
  urlSistemaM,
  modelosDaSerieM,
  modelosDasSeriesM,
  acharSistema,
  rotuloSerieI,
  faixaSerieI,
  DISCLAIMER_ES,
  DISCLAIMER_PT,
  type MarcaConfig,
  type FacetMarca,
  type ResumoMarcaPublico,
  type CategoriaMant,
} from "@/lib/marca-seo";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const cidadesTop = (pais: "UY" | "RS") =>
  (pais === "RS" ? CIDADES_POLO_RS : CIUDADES_POLO)
    .map((s) => LOCAIS_SEO.find((l) => l.slug === s && l.pais === pais))
    .filter((l): l is NonNullable<typeof l> => !!l);

export function PaginaMarcaSEO({
  config,
  facet,
  resumo,
}: {
  config: MarcaConfig;
  facet: FacetMarca;
  resumo: ResumoMarcaPublico;
}) {
  const { t, idioma, href } = useT();
  const pt = idioma === "pt";
  const base = `/repuestos-${config.slug}`;
  const marca = config.marca;
  const nf = (n: number) => n.toLocaleString(pt ? "pt-BR" : "es-UY");
  const region = pt ? "Rio Grande do Sul" : "Uruguay";
  const enRegion = pt ? `no ${region}` : `en ${region}`;
  const sistemaNome = (s: { es: string; pt: string }) => (pt ? s.pt : s.es);

  const h1 =
    facet.kind === "hub"
      ? t(`Repuestos ${marca} en Uruguay`, `Peças ${marca} no Rio Grande do Sul`)
      : facet.kind === "serie"
        ? `${t("Repuestos", "Peças")} ${marca} ${rotuloSerieI(facet.serie, idioma)} ${enRegion}`
        : facet.kind === "modelo"
          ? `${t("Repuestos", "Peças")} ${marca} ${facet.modelo.modelo} ${enRegion}`
          : facet.kind === "sistema"
            ? `${sistemaNome(facet.sistema)} ${marca} ${enRegion}`
            : facet.kind === "local"
              ? `${t("Repuestos", "Peças")} ${marca} en ${facet.local.ciudad}`
              : pt
                ? facet.art.titulo_pt
                : facet.art.titulo_es;

  const breadcrumbActual =
    facet.kind === "serie"
      ? rotuloSerieI(facet.serie, idioma)
      : facet.kind === "modelo"
        ? `${marca} ${facet.modelo.modelo}`
        : facet.kind === "sistema"
          ? sistemaNome(facet.sistema)
          : facet.kind === "mant"
            ? t("Mantenimiento", "Manutenção")
            : facet.kind === "local"
              ? facet.local.ciudad
              : "";

  const total =
    facet.kind === "sistema" ? contarSistemaM(facet.sistema, resumo.porCategoria) : resumo.total;

  const urlLojaInterna =
    facet.kind === "sistema"
      ? urlSistemaM(marca, facet.sistema)
      : facet.kind === "modelo"
        ? urlLojaMarca(marca, { q: facet.modelo.modelo })
        : urlLojaMarca(marca);
  const urlLoja = href(urlLojaInterna);

  const wa = whatsappContactUrl(
    facet.kind === "modelo"
      ? t(
          `¡Hola! Quiero cotizar repuestos para ${marca} ${facet.modelo.modelo}.`,
          `Olá! Quero orçar peças para o ${marca} ${facet.modelo.modelo}.`,
        )
      : facet.kind === "serie"
        ? t(
            `¡Hola! Quiero cotizar repuestos ${marca} ${facet.serie.rotulo}.`,
            `Olá! Quero orçar peças ${marca} ${facet.serie.rotulo}.`,
          )
        : facet.kind === "sistema"
          ? t(
              `¡Hola! Quiero cotizar ${facet.sistema.es.toLowerCase()} ${marca}.`,
              `Olá! Quero orçar ${facet.sistema.pt.toLowerCase()} ${marca}.`,
            )
          : facet.kind === "local"
            ? `¡Hola! Quiero cotizar repuestos ${marca} en ${facet.local.ciudad}.`
            : t(`¡Hola! Quiero cotizar repuestos ${marca}.`, `Olá! Quero orçar peças ${marca}.`),
  );

  const intro =
    facet.kind === "hub"
      ? t(
          `Más de ${nf(resumo.total)} repuestos ${marca} con código original para tractores y cosechadoras: motor, transmisión, tracción, hidráulica, frenos, embrague, filtros y eléctrica. ${config.tagline_es} Envíos a todo Uruguay y cotización por WhatsApp.`,
          `Mais de ${nf(resumo.total)} peças ${marca} com código original para tratores e colheitadeiras: motor, transmissão, tração, hidráulica, freios, embreagem, filtros e elétrica. ${config.tagline_pt} Enviamos para todo o RS e orçamento pelo WhatsApp.`,
        )
      : facet.kind === "serie"
        ? pt
          ? facet.serie.resumen_pt
          : facet.serie.resumen_es
        : facet.kind === "modelo"
          ? t(
              `Repuestos para el tractor ${marca} ${facet.modelo.modelo}${facet.modelo.hp ? ` (${facet.modelo.hp})` : ""}: motor, transmisión, tracción, hidráulica, frenos, embrague y filtros. Encontrá la pieza por código y cotizá por WhatsApp. Envíos a todo Uruguay.`,
              `Peças para o trator ${marca} ${facet.modelo.modelo}${facet.modelo.hp ? ` (${facet.modelo.hp})` : ""}: motor, transmissão, tração, hidráulica, freios, embreagem e filtros. Encontre a peça pelo código e faça seu orçamento pelo WhatsApp. Enviamos para todo o RS.`,
            )
          : facet.kind === "sistema"
            ? pt
              ? facet.sistema.resumen_pt
              : facet.sistema.resumen_es
            : facet.kind === "local"
              ? facet.local.intro_es
              : pt
                ? facet.art.resumen_pt
                : facet.art.resumen_es;

  const serieDoModelo =
    facet.kind === "modelo" ? config.series.find((s) => s.slug === facet.modelo.serie) : undefined;

  const listaModelos =
    facet.kind === "serie"
      ? modelosDaSerieM(config, facet.serie.slug)
      : facet.kind === "modelo"
        ? modelosDaSerieM(config, facet.modelo.serie).filter((m) => m.slug !== facet.modelo.slug)
        : facet.kind === "hub"
          ? config.modelos
          : facet.kind === "local"
            ? modelosDasSeriesM(config, facet.local.series)
            : [];

  // Página de cidade: peças ligadas por tema (os sistemas em foco da zona) e cidades vizinhas JD
  const focoSistemas =
    facet.kind === "local"
      ? [facet.local.foco, facet.local.foco2]
          .filter((s): s is string => !!s)
          .map((s) => acharSistema(config, s))
          .filter((s): s is NonNullable<typeof s> => !!s)
      : [];
  const vizinhosJD =
    facet.kind === "local"
      ? facet.local.vizinhos
          .map((s) => (config.locais ?? []).find((l) => l.slug === s))
          .filter((l): l is NonNullable<typeof l> => !!l)
      : [];
  // Hub: cidades agrupadas por departamento (silo geográfico) para descoberta
  const locaisPorDepto =
    facet.kind === "hub" && config.locais
      ? Object.entries(
          config.locais.reduce<Record<string, NonNullable<typeof config.locais>>>((acc, l) => {
            (acc[l.departamento] ??= []).push(l);
            return acc;
          }, {}),
        ).sort((a, b) => a[0].localeCompare(b[0], "es"))
      : [];

  const cidades = cidadesTop(pt ? "RS" : "UY");

  // Página de modelo: FAQ (mesmo texto do JSON-LD FAQPage) para aprofundar o conteúdo.
  const faqModelo =
    facet.kind === "modelo"
      ? pt
        ? [
            {
              q: `Quais peças vocês têm para o ${marca} ${facet.modelo.modelo}?`,
              a: `Na AGRO PARTS você encontra peças para o ${marca} ${facet.modelo.modelo}: motor, transmissão, tração, hidráulica, direção, freios, embreagem, filtros, rolamentos e retentores, com código original. Se não achar a peça, fale no WhatsApp que a gente procura.`,
            },
            {
              q: `Como sei se a peça serve no meu ${facet.modelo.modelo}?`,
              a: `Mande o código original da peça ou o número de série do trator e confirmamos a compatibilidade antes da compra. Um mesmo modelo pode ter variações conforme o ano.`,
            },
            {
              q: `Vocês enviam peças do ${facet.modelo.modelo} para o Rio Grande do Sul?`,
              a: `Sim. Enviamos peças ${marca} para todo o RS, com nota fiscal e transportadora. Faça seu orçamento pelo WhatsApp e combinamos o envio.`,
            },
          ]
        : [
            {
              q: `¿Qué repuestos tienen para el ${marca} ${facet.modelo.modelo}?`,
              a: `En AGRO PARTS conseguís repuestos para el ${marca} ${facet.modelo.modelo}: motor, transmisión, tracción, hidráulica, dirección, frenos, embrague, filtros, rodamientos y sellos, con código original. Si no ves la pieza, cotizá por WhatsApp y la buscamos.`,
            },
            {
              q: `¿Cómo sé si la pieza sirve en mi ${facet.modelo.modelo}?`,
              a: `Mandanos el código original de la pieza o el número de serie del tractor y te confirmamos la compatibilidad antes de comprar. Un mismo modelo puede tener variantes según el año.`,
            },
            {
              q: `¿Hacen envíos del ${facet.modelo.modelo} a todo Uruguay?`,
              a: `Sí. Enviamos repuestos ${marca} a todo Uruguay. Cotizá por WhatsApp y coordinamos el envío a tu localidad.`,
            },
          ]
      : [];

  return (
    <div className="min-h-screen bg-[#f3f5f1]">
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="text-white" style={{ backgroundColor: config.cor }}>
          <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
            <nav className="flex flex-wrap items-center gap-1 text-sm text-white/70">
              <Link to="/" className="hover:text-white">
                {t("Inicio", "Início")}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <a href={href(base)} className="hover:text-white">
                {t("Repuestos", "Peças")} {marca}
              </a>
              {facet.kind !== "hub" && (
                <>
                  <ChevronRight className="h-3.5 w-3.5" />
                  <span className="text-white">{breadcrumbActual}</span>
                </>
              )}
            </nav>
            <h1 className="mt-3 flex items-center gap-3 text-3xl font-extrabold md:text-5xl">
              <Tractor className="h-8 w-8 shrink-0 md:h-10 md:w-10" />
              {h1}
            </h1>
            <p className="mt-4 max-w-3xl text-white/90 md:text-lg">{intro}</p>
            {facet.kind !== "mant" && total > 0 && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold">
                <Boxes className="h-4 w-4" /> {nf(total)}{" "}
                {t("repuestos disponibles", "peças disponíveis")}
              </p>
            )}
            {facet.kind !== "mant" && (
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={urlLoja}
                  className="inline-flex h-12 items-center rounded-full bg-white px-6 font-bold"
                  style={{ color: config.cor }}
                >
                  {t("Ver catálogo", "Ver catálogo")}
                </a>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-emerald-600 px-6 font-bold text-white"
                >
                  <MessageCircle className="h-5 w-5" />{" "}
                  {t("Cotizar por WhatsApp", "Orçar pelo WhatsApp")}
                </a>
              </div>
            )}
          </div>
        </section>

        <div className="mx-auto max-w-7xl space-y-10 px-4 py-10">
          {/* Cidade: gancho local + peças ligadas por tema (sistemas em foco da zona) */}
          {facet.kind === "local" && (
            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 md:p-8">
              <p className="leading-relaxed text-zinc-700">{facet.local.gancho_es}</p>
              {focoSistemas.length > 0 && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {focoSistemas.map((s) => {
                    const n = contarSistemaM(s, resumo.porCategoria);
                    return (
                      <a
                        key={s.slug}
                        href={href(urlSistemaM(marca, s))}
                        className="group rounded-xl bg-[#f3f5f1] p-4 ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                      >
                        <span className="flex items-center gap-2 font-bold text-zinc-900 group-hover:text-primary">
                          <Wrench className="h-4 w-4 text-primary" /> {s.es} {marca}
                        </span>
                        <span className="mt-1 block text-xs text-zinc-500">
                          {n > 0 ? `${nf(n)} repuestos · ` : ""}
                          {s.resumen_es}
                        </span>
                      </a>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Artigo de manutenção */}
          {facet.kind === "mant" && (
            <article className="space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 md:p-8">
              {facet.art.secciones.map((s) => (
                <div key={pt ? s.h_pt : s.h_es}>
                  <h2 className="text-lg font-extrabold text-zinc-900">{pt ? s.h_pt : s.h_es}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                    {pt ? s.p_pt : s.p_es}
                  </p>
                </div>
              ))}
              <p className="rounded-xl bg-amber-50 p-4 text-xs text-amber-800 ring-1 ring-amber-200">
                {pt ? DISCLAIMER_PT : DISCLAIMER_ES}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={href(urlLojaMarca(marca))}
                  className="inline-flex h-11 items-center rounded-full px-6 font-bold text-white"
                  style={{ backgroundColor: config.cor }}
                >
                  {t("Ver repuestos", "Ver peças")} {marca}
                </a>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-emerald-600 px-6 font-bold text-white"
                >
                  <MessageCircle className="h-5 w-5" />{" "}
                  {t("Consultar por WhatsApp", "Falar no WhatsApp")}
                </a>
              </div>
            </article>
          )}

          {/* Modelo: descrição (reaproveita texto da série) + ficha rápida */}
          {facet.kind === "modelo" && (
            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 md:p-8">
              <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_260px]">
                <div>
                  <h2 className="text-xl font-extrabold text-zinc-900 md:text-2xl">
                    {marca} {facet.modelo.modelo}
                  </h2>
                  {serieDoModelo && (
                    <p className="mt-3 leading-relaxed text-zinc-700">
                      {t(
                        `El ${marca} ${facet.modelo.modelo} integra la ${rotuloSerieI(serieDoModelo, idioma)}. `,
                        `O ${marca} ${facet.modelo.modelo} faz parte da ${rotuloSerieI(serieDoModelo, idioma)}. `,
                      )}
                      {pt ? serieDoModelo.resumen_pt : serieDoModelo.resumen_es}
                    </p>
                  )}
                  <p className="mt-3 leading-relaxed text-zinc-700">
                    {t(
                      `En AGRO PARTS trabajamos repuestos para el ${facet.modelo.modelo} con código original: encontrá la pieza, confirmá la compatibilidad por número de serie y cotizá por WhatsApp.`,
                      `Na AGRO PARTS trabalhamos peças para o ${facet.modelo.modelo} com código original: ache a peça, confirme a compatibilidade pelo número de série e faça seu orçamento pelo WhatsApp.`,
                    )}
                  </p>
                </div>
                <dl className="h-fit rounded-xl bg-[#f3f5f1] p-5 text-sm ring-1 ring-black/5">
                  <div className="flex justify-between gap-3 py-1.5">
                    <dt className="text-zinc-500">{t("Marca", "Marca")}</dt>
                    <dd className="font-semibold text-zinc-900">{marca}</dd>
                  </div>
                  {serieDoModelo && (
                    <div className="flex justify-between gap-3 border-t border-black/5 py-1.5">
                      <dt className="text-zinc-500">{t("Serie", "Série")}</dt>
                      <dd className="text-right font-semibold text-zinc-900">
                        {rotuloSerieI(serieDoModelo, idioma)}
                      </dd>
                    </div>
                  )}
                  {facet.modelo.hp && (
                    <div className="flex justify-between gap-3 border-t border-black/5 py-1.5">
                      <dt className="text-zinc-500">{t("Potencia", "Potência")}</dt>
                      <dd className="font-semibold text-zinc-900">{facet.modelo.hp}</dd>
                    </div>
                  )}
                  {facet.modelo.motor && (
                    <div className="flex justify-between gap-3 border-t border-black/5 py-1.5">
                      <dt className="text-zinc-500">{t("Motor", "Motor")}</dt>
                      <dd className="font-semibold text-zinc-900">{facet.modelo.motor}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </section>
          )}

          {/* Modelo: FAQ */}
          {facet.kind === "modelo" && faqModelo.length > 0 && (
            <section>
              <h2 className="text-xl font-extrabold text-zinc-900 md:text-2xl">
                {t("Preguntas frecuentes", "Perguntas frequentes")}
              </h2>
              <div className="mt-4 space-y-3">
                {faqModelo.map((f) => (
                  <details
                    key={f.q}
                    className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5"
                  >
                    <summary className="cursor-pointer list-none font-bold text-zinc-900">
                      {f.q}
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Série do modelo */}
          {facet.kind === "modelo" && serieDoModelo && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <Layers className="h-5 w-5 text-primary" /> {t("Serie", "Série")}
              </h2>
              <div className="mt-4">
                <a
                  href={href(`${base}/serie/${serieDoModelo.slug}`)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-bold text-zinc-900 shadow-sm ring-1 ring-black/5 hover:text-primary hover:ring-primary/40"
                >
                  {marca} {rotuloSerieI(serieDoModelo, idioma)}
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>
            </section>
          )}

          {/* Séries (hub) */}
          {facet.kind === "hub" && config.series.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <Layers className="h-5 w-5 text-primary" />{" "}
                {t("Repuestos por serie de tractor", "Peças por série de trator")}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {config.series.map((s) => (
                  <a
                    key={s.slug}
                    href={href(`${base}/serie/${s.slug}`)}
                    className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                  >
                    <span className="block font-bold text-zinc-900 group-hover:text-primary">
                      {rotuloSerieI(s, idioma)}
                    </span>
                    <span className="mt-0.5 block text-xs text-zinc-500">
                      {faixaSerieI(s, idioma)}
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Componentes / sistemas */}
          <section>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
              <Wrench className="h-5 w-5 text-primary" />{" "}
              {t("Repuestos por componente", "Peças por componente")}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {config.sistemas.map((s) => {
                const n = contarSistemaM(s, resumo.porCategoria);
                const activo = facet.kind === "sistema" && facet.sistema.slug === s.slug;
                return (
                  <a
                    key={s.slug}
                    href={href(`${base}/componente/${s.slug}`)}
                    className={`group rounded-2xl p-4 shadow-sm ring-1 transition hover:-translate-y-0.5 ${
                      activo
                        ? "text-white ring-black/10"
                        : "bg-white ring-black/5 hover:ring-primary/40"
                    }`}
                    style={activo ? { backgroundColor: config.cor } : undefined}
                  >
                    <span
                      className={`block font-bold ${activo ? "text-white" : "text-zinc-900 group-hover:text-primary"}`}
                    >
                      {sistemaNome(s)}
                    </span>
                    <span
                      className={`mt-0.5 block text-xs ${activo ? "text-white/80" : "text-zinc-500"}`}
                    >
                      {n > 0
                        ? `${nf(n)} ${t("repuestos", "peças")}`
                        : t("Ver repuestos", "Ver peças")}
                    </span>
                  </a>
                );
              })}
            </div>
          </section>

          {/* Modelos */}
          {listaModelos.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <Tractor className="h-5 w-5 text-primary" />{" "}
                {facet.kind === "modelo"
                  ? t("Otros modelos de la serie", "Outros modelos da série")
                  : facet.kind === "serie"
                    ? t("Modelos de la serie", "Modelos da série")
                    : t(
                        `Repuestos por modelo de tractor ${marca}`,
                        `Peças por modelo de trator ${marca}`,
                      )}
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {listaModelos.map((m) => (
                  <a
                    key={m.slug}
                    href={href(`${base}/modelo/${m.slug}`)}
                    className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                    title={m.hp ? `${m.modelo} · ${m.hp}` : m.modelo}
                  >
                    {m.modelo}
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Piezas long-tail */}
          {facet.kind !== "mant" && (
            <section>
              <h2 className="text-xl font-extrabold text-zinc-900 md:text-2xl">
                {t(`Piezas ${marca} más buscadas`, `Peças ${marca} mais buscadas`)}
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {config.piezas.map((p) => (
                  <a
                    key={p}
                    href={href(
                      facet.kind === "modelo"
                        ? urlLojaMarca(marca, { q: `${facet.modelo.modelo} ${p}` })
                        : urlLojaMarca(marca, { q: p }),
                    )}
                    className="rounded-full bg-white px-4 py-2 text-sm font-medium text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                  >
                    {cap(p)}
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Peças reais em estoque: links diretos p/ as páginas de peça (autoridade do hub → produto) */}
          {facet.kind !== "mant" &&
            facet.kind !== "local" &&
            resumo.destaques &&
            resumo.destaques.length > 0 && (
              <section>
                <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                  <Boxes className="h-5 w-5 text-primary" />{" "}
                  {t(`Repuestos ${marca} en stock`, `Peças ${marca} em estoque`)}
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  {t(
                    "Algunas piezas disponibles ahora. Tocá para ver el detalle y cotizar.",
                    "Algumas peças disponíveis agora. Toque para ver o detalhe e cotar.",
                  )}
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {resumo.destaques.map((p) => (
                    <a
                      key={p.sku}
                      href={href(`/produto/${encodeURIComponent(p.sku)}`)}
                      className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-black/10 transition hover:ring-primary/40"
                    >
                      <span className="line-clamp-2 font-medium text-zinc-800">
                        {nomeLegivel(nomePeca({ nome: p.nome }, idioma))}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-zinc-500">{p.codigo}</span>
                    </a>
                  ))}
                </div>
              </section>
            )}

          {/* Manutenção (cards) */}
          {config.mantenimiento.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <BookOpen className="h-5 w-5 text-primary" />{" "}
                {t(`Guías de mantenimiento ${marca}`, `Guias de manutenção ${marca}`)}
              </h2>
              {(() => {
                const arts = config.mantenimiento.filter(
                  (a) => !(facet.kind === "mant" && a.slug === facet.art.slug),
                );
                const ORDEN: CategoriaMant[] = [
                  "mantenimiento",
                  "transmision",
                  "motor",
                  "repotenciacion",
                  "lubricantes",
                  "hidraulica",
                  "electrica",
                ];
                const LABEL: Record<CategoriaMant, [string, string]> = {
                  mantenimiento: ["Mantenimiento", "Manutenção"],
                  transmision: ["Transmisión y cambios", "Transmissão e câmbios"],
                  motor: ["Motor y potencia", "Motor e potência"],
                  repotenciacion: ["Repotenciación / chip tuning", "Repotenciação / chip tuning"],
                  lubricantes: ["Lubricantes y fluidos", "Lubrificantes e fluidos"],
                  hidraulica: ["Hidráulica y actuadores", "Hidráulica e atuadores"],
                  electrica: ["Sistema eléctrico", "Sistema elétrico"],
                };
                const grupos = ORDEN.map(
                  (cat) =>
                    [cat, arts.filter((a) => (a.categoria ?? "mantenimiento") === cat)] as const,
                ).filter(([, list]) => list.length > 0);
                const varias = grupos.length > 1;
                return grupos.map(([cat, list]) => (
                  <div key={cat} className="mt-5 first:mt-4">
                    {varias && (
                      <h3 className="text-sm font-bold uppercase tracking-wide text-zinc-500">
                        {t(LABEL[cat][0], LABEL[cat][1])}
                      </h3>
                    )}
                    <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {list.map((a) => (
                        <a
                          key={a.slug}
                          href={href(`${base}/mantenimiento/${a.slug}`)}
                          className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                        >
                          <span className="block font-bold text-zinc-900 group-hover:text-primary">
                            {pt ? a.titulo_pt : a.titulo_es}
                          </span>
                          <span className="mt-1 block text-xs text-zinc-500">
                            {pt ? a.resumen_pt : a.resumen_es}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                ));
              })()}
            </section>
          )}

          {/* Texto SEO */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
            <h2 className="text-lg font-extrabold text-zinc-900">
              {t(
                `Distribuidora de repuestos ${marca} en Uruguay`,
                `Distribuidora de peças ${marca} no Rio Grande do Sul`,
              )}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              {pt ? config.texto_seo_pt : config.texto_seo_es}
            </p>
          </section>

          {/* Cidades John Deere no Uruguai (hub) — descoberta das páginas de cidade */}
          {facet.kind === "hub" && !pt && (config.locais?.length ?? 0) > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <MapPin className="h-5 w-5 text-primary" /> Repuestos {marca} por ciudad en Uruguay
              </h2>
              <p className="mt-2 text-sm text-zinc-600">
                Llegamos a todo el país. Elegí tu ciudad para ver repuestos {marca} y las piezas más
                pedidas en tu zona.
              </p>
              <div className="mt-5 space-y-5">
                {locaisPorDepto.map(([depto, ciudades]) => (
                  <div key={depto}>
                    <h3 className="text-sm font-bold uppercase tracking-wide text-zinc-500">
                      {depto}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {ciudades.map((l) => (
                        <a
                          key={l.slug}
                          href={href(`${base}/${l.slug}`)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                          title={`${l.ciudad}, ${l.departamento}`}
                        >
                          <MapPin className="h-4 w-4 text-primary" /> {l.ciudad}
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Cidades vizinhas John Deere (faceta local) */}
          {facet.kind === "local" && vizinhosJD.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <MapPin className="h-5 w-5 text-primary" /> Repuestos {marca} en otras ciudades
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {vizinhosJD.map((l) => (
                  <a
                    key={l.slug}
                    href={href(`${base}/${l.slug}`)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                  >
                    <MapPin className="h-4 w-4 text-primary" /> {l.ciudad}
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Cidades (genérico, exceto na própria página de cidade) */}
          {cidades.length > 0 && facet.kind !== "local" && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <MapPin className="h-5 w-5 text-primary" />{" "}
                {t(`Repuestos ${marca} por ciudad`, `Peças ${marca} por cidade`)}
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {cidades.map((l) => (
                  <Link
                    key={l.slug}
                    to="/repuestos-agricolas/$local"
                    params={{ local: l.slug }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                  >
                    <MapPin className="h-4 w-4 text-primary" /> {l.nome}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
