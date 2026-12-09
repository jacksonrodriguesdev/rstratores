// Páginas de SEO de tratores John Deere (espanhol, foco Uruguai): hub, por série, por modelo, por
// sistema/componente e artigos de manutenção. Conteúdo rico em palavras-chave, contagens reais da
// linha agrícola (tabela agricolas, marca John Deere) e muitos links internos. O CTA leva à loja já
// filtrada (/loja?marca=John Deere&...) e ao WhatsApp.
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
import { whatsappContactUrl } from "@/lib/whatsapp";
import type { ResumoJohnDeerePublico } from "@/lib/john-deere";
import {
  SERIES_JD,
  MODELOS_JD,
  SISTEMAS_JD,
  PIEZAS_JD,
  MANTENIMIENTO_JD,
  LOCAIS_JD,
  modelosDaSerie,
  contarSistema,
  urlSistema,
  urlJD,
  DISCLAIMER_ES,
  type SerieJD,
  type ModeloJD,
  type SistemaJD,
  type MantenimientoJD,
} from "@/lib/seo-john-deere";

export type FacetJD =
  | { kind: "hub" }
  | { kind: "serie"; serie: SerieJD }
  | { kind: "modelo"; modelo: ModeloJD }
  | { kind: "sistema"; sistema: SistemaJD }
  | { kind: "mantenimiento"; art: MantenimientoJD };

const nf = (n: number) => n.toLocaleString("es-UY");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Cidades-polo agrícolas do Uruguai (links internos para as páginas de cidade agrícolas).
const CIDADES_POLO = [
  "montevideo",
  "canelones",
  "san-jose-de-mayo",
  "colonia-del-sacramento",
  "mercedes",
  "fray-bentos",
  "paysandu",
  "salto",
  "young",
  "durazno",
  "florida",
  "tacuarembo",
  "melo",
  "treinta-y-tres",
];
const cidadesTop = () =>
  CIDADES_POLO.map((s) => LOCAIS_JD.find((l) => l.slug === s)).filter(
    (l): l is NonNullable<typeof l> => !!l,
  );

export function PaginaJohnDeereSEO({
  facet,
  resumo,
}: {
  facet: FacetJD;
  resumo: ResumoJohnDeerePublico;
}) {
  const h1 =
    facet.kind === "hub"
      ? "Repuestos John Deere en Uruguay"
      : facet.kind === "serie"
        ? `Repuestos John Deere ${facet.serie.rotulo} en Uruguay`
        : facet.kind === "modelo"
          ? `Repuestos John Deere ${facet.modelo.modelo} en Uruguay`
          : facet.kind === "sistema"
            ? `${facet.sistema.es} John Deere en Uruguay`
            : facet.art.titulo_es;

  const breadcrumbActual =
    facet.kind === "serie"
      ? facet.serie.rotulo
      : facet.kind === "modelo"
        ? `John Deere ${facet.modelo.modelo}`
        : facet.kind === "sistema"
          ? facet.sistema.es
          : facet.kind === "mantenimiento"
            ? "Mantenimiento"
            : "";

  const total =
    facet.kind === "sistema" ? contarSistema(facet.sistema, resumo.porCategoria) : resumo.total;

  const urlLoja =
    facet.kind === "sistema"
      ? urlSistema(facet.sistema)
      : facet.kind === "modelo"
        ? urlJD({ q: facet.modelo.modelo })
        : urlJD();

  const wa = whatsappContactUrl(
    facet.kind === "modelo"
      ? `¡Hola! Quiero cotizar repuestos para John Deere ${facet.modelo.modelo}.`
      : facet.kind === "serie"
        ? `¡Hola! Quiero cotizar repuestos John Deere ${facet.serie.rotulo}.`
        : facet.kind === "sistema"
          ? `¡Hola! Quiero cotizar ${facet.sistema.es.toLowerCase()} John Deere.`
          : "¡Hola! Quiero cotizar repuestos John Deere.",
  );

  const intro =
    facet.kind === "hub"
      ? `Más de ${nf(resumo.total)} repuestos John Deere con código original para tractores y cosechadoras: motor PowerTech, transmisión PowrQuad, tracción, hidráulica, frenos, embrague, filtros y eléctrica. Toda la línea (series 4000, 5E, 6000/6J, 6M, 7000/7J, 8R y 9R). Envíos a todo Uruguay y cotización por WhatsApp.`
      : facet.kind === "serie"
        ? facet.serie.resumen_es
        : facet.kind === "modelo"
          ? `Repuestos para el tractor John Deere ${facet.modelo.modelo}${facet.modelo.hp ? ` (${facet.modelo.hp})` : ""}: motor, transmisión, tracción, hidráulica, frenos, embrague y filtros. Encontrá la pieza por código y cotizá por WhatsApp. Envíos a todo Uruguay.`
          : facet.kind === "sistema"
            ? facet.sistema.resumen_es
            : facet.art.resumen_es;

  const serieDoModelo =
    facet.kind === "modelo" ? SERIES_JD.find((s) => s.slug === facet.modelo.serie) : undefined;

  return (
    <div className="min-h-screen bg-[#f3f5f1]">
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="bg-[#2d6a1e] text-white">
          <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
            <nav className="flex flex-wrap items-center gap-1 text-sm text-white/70">
              <Link to="/" className="hover:text-white">
                Inicio
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link to="/repuestos-john-deere" className="hover:text-white">
                Repuestos John Deere
              </Link>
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
            {facet.kind !== "mantenimiento" && total > 0 && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold">
                <Boxes className="h-4 w-4" /> {nf(total)} repuestos disponibles
              </p>
            )}
            {facet.kind !== "mantenimiento" && (
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={urlLoja}
                  className="inline-flex h-12 items-center rounded-full bg-white px-6 font-bold text-[#2d6a1e]"
                >
                  Ver catálogo
                </a>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-emerald-600 px-6 font-bold text-white"
                >
                  <MessageCircle className="h-5 w-5" /> Cotizar por WhatsApp
                </a>
              </div>
            )}
          </div>
        </section>

        <div className="mx-auto max-w-7xl space-y-10 px-4 py-10">
          {/* Artigo de manutenção */}
          {facet.kind === "mantenimiento" && (
            <article className="space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 md:p-8">
              {facet.art.secciones.map((s) => (
                <div key={s.h_es}>
                  <h2 className="text-lg font-extrabold text-zinc-900">{s.h_es}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600">{s.p_es}</p>
                </div>
              ))}
              <p className="rounded-xl bg-amber-50 p-4 text-xs text-amber-800 ring-1 ring-amber-200">
                {DISCLAIMER_ES}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={urlJD()}
                  className="inline-flex h-11 items-center rounded-full bg-[#2d6a1e] px-6 font-bold text-white"
                >
                  Ver repuestos John Deere
                </a>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-emerald-600 px-6 font-bold text-white"
                >
                  <MessageCircle className="h-5 w-5" /> Consultar por WhatsApp
                </a>
              </div>
            </article>
          )}

          {/* Série do modelo */}
          {facet.kind === "modelo" && serieDoModelo && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <Layers className="h-5 w-5 text-primary" /> Serie
              </h2>
              <div className="mt-4">
                <Link
                  to="/repuestos-john-deere/serie/$serie"
                  params={{ serie: serieDoModelo.slug }}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-bold text-zinc-900 shadow-sm ring-1 ring-black/5 hover:text-primary hover:ring-primary/40"
                >
                  John Deere {serieDoModelo.rotulo}
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </section>
          )}

          {/* Séries (hub) */}
          {facet.kind === "hub" && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <Layers className="h-5 w-5 text-primary" /> Repuestos por serie de tractor
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {SERIES_JD.map((s) => (
                  <Link
                    key={s.slug}
                    to="/repuestos-john-deere/serie/$serie"
                    params={{ serie: s.slug }}
                    className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                  >
                    <span className="block font-bold text-zinc-900 group-hover:text-primary">
                      {s.rotulo}
                    </span>
                    <span className="mt-0.5 block text-xs text-zinc-500">{s.faixa}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Componentes / sistemas (hub, serie, modelo, sistema) */}
          <section>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
              <Wrench className="h-5 w-5 text-primary" /> Repuestos por componente
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {SISTEMAS_JD.map((s) => {
                const n = contarSistema(s, resumo.porCategoria);
                const activo = facet.kind === "sistema" && facet.sistema.slug === s.slug;
                return (
                  <Link
                    key={s.slug}
                    to="/repuestos-john-deere/componente/$sistema"
                    params={{ sistema: s.slug }}
                    className={`group rounded-2xl p-4 shadow-sm ring-1 transition hover:-translate-y-0.5 ${
                      activo
                        ? "bg-[#2d6a1e] text-white ring-black/10"
                        : "bg-white ring-black/5 hover:ring-primary/40"
                    }`}
                  >
                    <span
                      className={`block font-bold ${activo ? "text-white" : "text-zinc-900 group-hover:text-primary"}`}
                    >
                      {s.es}
                    </span>
                    <span
                      className={`mt-0.5 block text-xs ${activo ? "text-white/80" : "text-zinc-500"}`}
                    >
                      {n > 0 ? `${nf(n)} repuestos` : "Ver repuestos"}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Modelos (hub = todos; serie = da série; modelo = otros de la serie) */}
          {(() => {
            const lista =
              facet.kind === "serie"
                ? modelosDaSerie(facet.serie.slug)
                : facet.kind === "modelo"
                  ? modelosDaSerie(facet.modelo.serie).filter((m) => m.slug !== facet.modelo.slug)
                  : facet.kind === "hub"
                    ? MODELOS_JD
                    : [];
            if (!lista.length) return null;
            const titulo =
              facet.kind === "modelo"
                ? "Otros modelos de la serie"
                : facet.kind === "serie"
                  ? "Modelos de la serie"
                  : "Repuestos por modelo de tractor John Deere";
            return (
              <section>
                <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                  <Tractor className="h-5 w-5 text-primary" /> {titulo}
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {lista.map((m) => (
                    <Link
                      key={m.slug}
                      to="/repuestos-john-deere/modelo/$modelo"
                      params={{ modelo: m.slug }}
                      className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                      title={m.hp ? `${m.modelo} · ${m.hp}` : m.modelo}
                    >
                      {m.modelo}
                    </Link>
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Piezas long-tail */}
          {facet.kind !== "mantenimiento" && (
            <section>
              <h2 className="text-xl font-extrabold text-zinc-900 md:text-2xl">
                Piezas John Deere más buscadas
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {PIEZAS_JD.map((p) => (
                  <a
                    key={p}
                    href={
                      facet.kind === "modelo"
                        ? urlJD({ q: `${facet.modelo.modelo} ${p}` })
                        : urlJD({ q: p })
                    }
                    className="rounded-full bg-white px-4 py-2 text-sm font-medium text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                  >
                    {cap(p)}
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Manutenção (cards) */}
          <section>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
              <BookOpen className="h-5 w-5 text-primary" /> Guías de mantenimiento John Deere
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MANTENIMIENTO_JD.filter(
                (a) => !(facet.kind === "mantenimiento" && a.slug === facet.art.slug),
              ).map((a) => (
                <Link
                  key={a.slug}
                  to="/repuestos-john-deere/mantenimiento/$tema"
                  params={{ tema: a.slug }}
                  className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                >
                  <span className="block font-bold text-zinc-900 group-hover:text-primary">
                    {a.titulo_es}
                  </span>
                  <span className="mt-1 block text-xs text-zinc-500">{a.resumen_es}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Texto SEO */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
            <h2 className="text-lg font-extrabold text-zinc-900">
              Distribuidora de repuestos John Deere en Uruguay
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              En AGRO PARTS trabajamos repuestos John Deere para tractores y cosechadoras de toda la
              línea: series clásicas 4000, 5000 y 6000, la línea 6J y 6M de Montenegro, las series
              7000/7J, y los tractores grandes 8R y 9R. Motor PowerTech, transmisión PowrQuad y
              AutoQuad, eje de tracción (MFWD), sistema hidráulico, dirección, frenos, embrague,
              filtros, rodamientos, sellos y piezas de cosechadora — cada repuesto con su código
              original para que cotices rápido y sin errores. Micro-exportación desde Chuy con 0% de
              arancel Mercosur y entrega a todo Uruguay.
            </p>
          </section>

          {/* Cidades */}
          <section>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
              <MapPin className="h-5 w-5 text-primary" /> Repuestos John Deere por ciudad
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {cidadesTop().map((l) => (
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
        </div>
      </main>
    </div>
  );
}

// JSON-LD: Store/oferta para hub, série, modelo e sistema; Article para manutenção.
export function ldJohnDeereSEO(facet: FacetJD, url: string, total: number) {
  if (facet.kind === "mantenimiento") {
    return [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: facet.art.titulo_es,
        description: facet.art.resumen_es,
        inLanguage: "es",
        author: { "@type": "Organization", name: "AGRO PARTS" },
        publisher: { "@type": "Organization", name: "AGRO PARTS" },
        mainEntityOfPage: url,
      },
    ];
  }
  const nome =
    facet.kind === "serie"
      ? `Repuestos John Deere ${facet.serie.rotulo}`
      : facet.kind === "modelo"
        ? `Repuestos John Deere ${facet.modelo.modelo}`
        : facet.kind === "sistema"
          ? `${facet.sistema.es} John Deere`
          : "Repuestos John Deere";
  return [
    {
      "@context": "https://schema.org",
      "@type": "Store",
      name: `AGRO PARTS — ${nome}`,
      description: `${nome} en Uruguay, con código original. Envíos a todo el país.`,
      url,
      brand: { "@type": "Brand", name: "John Deere" },
      areaServed: "Uruguay",
      ...(total > 0 && {
        makesOffer: {
          "@type": "Offer",
          itemOffered: { "@type": "Product", category: "Repuestos agrícolas", name: nome },
        },
      }),
    },
  ];
}
