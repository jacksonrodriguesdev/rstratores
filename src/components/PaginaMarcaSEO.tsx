// Componente genérico das páginas de SEO por marca de trator (engine em src/lib/marca-seo.ts).
// Facetas: hub, série, modelo, componente e manutenção. Links internos montados por string a partir
// de config.slug (/repuestos-<slug>/...), para servir qualquer marca com o mesmo componente.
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
import { LOCAIS_SEO } from "@/lib/locais-seo";
import { CIUDADES_POLO } from "@/lib/seo-estandar";
import {
  contarSistemaM,
  urlLojaMarca,
  urlSistemaM,
  modelosDaSerieM,
  DISCLAIMER_ES,
  type MarcaConfig,
  type FacetMarca,
  type ResumoMarcaPublico,
} from "@/lib/marca-seo";

const nf = (n: number) => n.toLocaleString("es-UY");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const cidadesTop = () =>
  CIUDADES_POLO.map((s) => LOCAIS_SEO.find((l) => l.slug === s && l.pais === "UY")).filter(
    (l): l is NonNullable<typeof l> => !!l,
  );

export function PaginaMarcaSEO({
  config,
  facet,
  resumo,
}: {
  config: MarcaConfig;
  facet: FacetMarca;
  resumo: ResumoMarcaPublico;
}) {
  const base = `/repuestos-${config.slug}`;
  const marca = config.marca;

  const h1 =
    facet.kind === "hub"
      ? `Repuestos ${marca} en Uruguay`
      : facet.kind === "serie"
        ? `Repuestos ${marca} ${facet.serie.rotulo} en Uruguay`
        : facet.kind === "modelo"
          ? `Repuestos ${marca} ${facet.modelo.modelo} en Uruguay`
          : facet.kind === "sistema"
            ? `${facet.sistema.es} ${marca} en Uruguay`
            : facet.art.titulo_es;

  const breadcrumbActual =
    facet.kind === "serie"
      ? facet.serie.rotulo
      : facet.kind === "modelo"
        ? `${marca} ${facet.modelo.modelo}`
        : facet.kind === "sistema"
          ? facet.sistema.es
          : facet.kind === "mant"
            ? "Mantenimiento"
            : "";

  const total =
    facet.kind === "sistema" ? contarSistemaM(facet.sistema, resumo.porCategoria) : resumo.total;

  const urlLoja =
    facet.kind === "sistema"
      ? urlSistemaM(marca, facet.sistema)
      : facet.kind === "modelo"
        ? urlLojaMarca(marca, { q: facet.modelo.modelo })
        : urlLojaMarca(marca);

  const wa = whatsappContactUrl(
    facet.kind === "modelo"
      ? `¡Hola! Quiero cotizar repuestos para ${marca} ${facet.modelo.modelo}.`
      : facet.kind === "serie"
        ? `¡Hola! Quiero cotizar repuestos ${marca} ${facet.serie.rotulo}.`
        : facet.kind === "sistema"
          ? `¡Hola! Quiero cotizar ${facet.sistema.es.toLowerCase()} ${marca}.`
          : `¡Hola! Quiero cotizar repuestos ${marca}.`,
  );

  const intro =
    facet.kind === "hub"
      ? `Más de ${nf(resumo.total)} repuestos ${marca} con código original para tractores y cosechadoras: motor, transmisión, tracción, hidráulica, frenos, embrague, filtros y eléctrica. ${config.tagline_es} Envíos a todo Uruguay y cotización por WhatsApp.`
      : facet.kind === "serie"
        ? facet.serie.resumen_es
        : facet.kind === "modelo"
          ? `Repuestos para el tractor ${marca} ${facet.modelo.modelo}${facet.modelo.hp ? ` (${facet.modelo.hp})` : ""}: motor, transmisión, tracción, hidráulica, frenos, embrague y filtros. Encontrá la pieza por código y cotizá por WhatsApp. Envíos a todo Uruguay.`
          : facet.kind === "sistema"
            ? facet.sistema.resumen_es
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
                Inicio
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <a href={base} className="hover:text-white">
                Repuestos {marca}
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
                <Boxes className="h-4 w-4" /> {nf(total)} repuestos disponibles
              </p>
            )}
            {facet.kind !== "mant" && (
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={urlLoja}
                  className="inline-flex h-12 items-center rounded-full bg-white px-6 font-bold"
                  style={{ color: config.cor }}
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
          {facet.kind === "mant" && (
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
                  href={urlLojaMarca(marca)}
                  className="inline-flex h-11 items-center rounded-full px-6 font-bold text-white"
                  style={{ backgroundColor: config.cor }}
                >
                  Ver repuestos {marca}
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
                <a
                  href={`${base}/serie/${serieDoModelo.slug}`}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-bold text-zinc-900 shadow-sm ring-1 ring-black/5 hover:text-primary hover:ring-primary/40"
                >
                  {marca} {serieDoModelo.rotulo}
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>
            </section>
          )}

          {/* Séries (hub) */}
          {facet.kind === "hub" && config.series.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <Layers className="h-5 w-5 text-primary" /> Repuestos por serie de tractor
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {config.series.map((s) => (
                  <a
                    key={s.slug}
                    href={`${base}/serie/${s.slug}`}
                    className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                  >
                    <span className="block font-bold text-zinc-900 group-hover:text-primary">
                      {s.rotulo}
                    </span>
                    <span className="mt-0.5 block text-xs text-zinc-500">{s.faixa}</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Componentes / sistemas */}
          <section>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
              <Wrench className="h-5 w-5 text-primary" /> Repuestos por componente
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {config.sistemas.map((s) => {
                const n = contarSistemaM(s, resumo.porCategoria);
                const activo = facet.kind === "sistema" && facet.sistema.slug === s.slug;
                return (
                  <a
                    key={s.slug}
                    href={`${base}/componente/${s.slug}`}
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
                      {s.es}
                    </span>
                    <span
                      className={`mt-0.5 block text-xs ${activo ? "text-white/80" : "text-zinc-500"}`}
                    >
                      {n > 0 ? `${nf(n)} repuestos` : "Ver repuestos"}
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
                  ? "Otros modelos de la serie"
                  : facet.kind === "serie"
                    ? "Modelos de la serie"
                    : `Repuestos por modelo de tractor ${marca}`}
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {listaModelos.map((m) => (
                  <a
                    key={m.slug}
                    href={`${base}/modelo/${m.slug}`}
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
                Piezas {marca} más buscadas
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {config.piezas.map((p) => (
                  <a
                    key={p}
                    href={
                      facet.kind === "modelo"
                        ? urlLojaMarca(marca, { q: `${facet.modelo.modelo} ${p}` })
                        : urlLojaMarca(marca, { q: p })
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
          {config.mantenimiento.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <BookOpen className="h-5 w-5 text-primary" /> Guías de mantenimiento {marca}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {config.mantenimiento
                  .filter((a) => !(facet.kind === "mant" && a.slug === facet.art.slug))
                  .map((a) => (
                    <a
                      key={a.slug}
                      href={`${base}/mantenimiento/${a.slug}`}
                      className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                    >
                      <span className="block font-bold text-zinc-900 group-hover:text-primary">
                        {a.titulo_es}
                      </span>
                      <span className="mt-1 block text-xs text-zinc-500">{a.resumen_es}</span>
                    </a>
                  ))}
              </div>
            </section>
          )}

          {/* Texto SEO */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
            <h2 className="text-lg font-extrabold text-zinc-900">
              Distribuidora de repuestos {marca} en Uruguay
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">{config.texto_seo_es}</p>
          </section>

          {/* Cidades */}
          <section>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
              <MapPin className="h-5 w-5 text-primary" /> Repuestos {marca} por ciudad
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
