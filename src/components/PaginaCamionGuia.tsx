// Página de guia de manutenção da linha de caminhões (espanhol). Artigo informacional com seções,
// FAQ visível (exigência do Google para FAQPage), CTA ao catálogo filtrado e links internos para
// as outras guias e para o sistema de peça relacionado. Constrói autoridade tópica e captura
// buscas informacionais ("cómo", "síntomas", "cada cuánto") que depois viram cotação.
import { Link } from "@tanstack/react-router";
import { ChevronRight, Truck, MessageCircle, Wrench, BookOpen, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { whatsappContactUrl } from "@/lib/whatsapp";
import { MANTENIMIENTO_CAMION, DISCLAIMER_CAMION, type GuiaCamion } from "@/lib/seo-camiones-guias";
import { GRUPOS_CAMION, slugGrupo, urlCamion } from "@/lib/seo-camiones";
import { ldBreadcrumb, ldFAQ, ldItemList } from "@/lib/seo-estandar";
import { SITE_URL } from "@/lib/site";

const grupoDaGuia = (cat?: string) =>
  cat ? (GRUPOS_CAMION.find((g) => g.cat === cat) ?? null) : null;

export function PaginaCamionGuia({ guia }: { guia: GuiaCamion }) {
  const grupo = grupoDaGuia(guia.cat);
  const wa = whatsappContactUrl(`¡Hola! Quiero consultar por ${guia.titulo.toLowerCase()}.`);
  const otras = MANTENIMIENTO_CAMION.filter((g) => g.slug !== guia.slug);

  return (
    <div className="min-h-screen bg-[#f3f5f1]">
      <SiteHeader />
      <main>
        <section className="bg-[#06321b] text-white">
          <div className="mx-auto max-w-4xl px-4 py-10 md:py-14">
            <nav className="flex flex-wrap items-center gap-1 text-sm text-white/70">
              <Link to="/" className="hover:text-white">
                Inicio
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link to="/repuestos-camiones" className="hover:text-white">
                Repuestos de camiones
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link to="/repuestos-camiones/mantenimiento" className="hover:text-white">
                Guías
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-white">{guia.titulo}</span>
            </nav>
            <h1 className="mt-3 flex items-start gap-3 text-3xl font-extrabold md:text-4xl">
              <BookOpen className="mt-1 h-7 w-7 shrink-0 md:h-8 md:w-8" />
              {guia.titulo}
            </h1>
            <p className="mt-4 max-w-3xl text-white/85 md:text-lg">{guia.resumen}</p>
          </div>
        </section>

        <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
          {/* Artigo (seções) */}
          <article className="space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 md:p-8">
            {guia.secciones.map((s) => (
              <div key={s.h}>
                <h2 className="text-lg font-extrabold text-zinc-900">{s.h}</h2>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600">{s.p}</p>
              </div>
            ))}
            <p className="rounded-xl bg-amber-50 p-4 text-xs text-amber-800 ring-1 ring-amber-200">
              {DISCLAIMER_CAMION}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={grupo ? urlCamion({ categoria: grupo.cat }) : urlCamion()}
                className="inline-flex h-11 items-center rounded-full bg-[#06321b] px-6 font-bold text-white"
              >
                {grupo ? `Ver ${grupo.es.toLowerCase()} para camión` : "Ver repuestos para camión"}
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

          {/* FAQ visível (necessário para o FAQPage do Google) */}
          {guia.faq.length > 0 && (
            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 md:p-8">
              <h2 className="text-xl font-extrabold text-zinc-900">Preguntas frecuentes</h2>
              <dl className="mt-4 space-y-4">
                {guia.faq.map((f) => (
                  <div key={f.q} className="border-b border-zinc-100 pb-4 last:border-0 last:pb-0">
                    <dt className="font-bold text-zinc-900">{f.q}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-zinc-600">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Link para o sistema de peça relacionado */}
          {grupo && (
            <a
              href={`/repuestos-camiones/sistema/${slugGrupo(grupo.cat)}`}
              className="flex items-center justify-between gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:ring-primary/40"
            >
              <span className="flex items-center gap-3 font-bold text-zinc-900">
                <Wrench className="h-5 w-5 text-primary" />
                Ver todos los repuestos de {grupo.es.toLowerCase()} para camión
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-primary" />
            </a>
          )}

          {/* Outras guias (links internos) */}
          <section>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
              <BookOpen className="h-5 w-5 text-primary" /> Otras guías de camión
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {otras.map((g) => (
                <Link
                  key={g.slug}
                  to="/repuestos-camiones/mantenimiento/$tema"
                  params={{ tema: g.slug }}
                  className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                >
                  <span className="block font-bold text-zinc-900 group-hover:text-primary">
                    {g.titulo}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-xs text-zinc-500">{g.resumen}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Volta ao hub */}
          <a
            href="/repuestos-camiones"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <Truck className="h-4 w-4" /> Ver todo el catálogo de repuestos para camiones
          </a>
        </div>
      </main>
    </div>
  );
}

// Hub das guias: /repuestos-camiones/mantenimiento — lista todas as guias (link interno forte).
export function PaginaCamionGuiasHub() {
  return (
    <div className="min-h-screen bg-[#f3f5f1]">
      <SiteHeader />
      <main>
        <section className="bg-[#06321b] text-white">
          <div className="mx-auto max-w-5xl px-4 py-10 md:py-14">
            <nav className="flex flex-wrap items-center gap-1 text-sm text-white/70">
              <Link to="/" className="hover:text-white">
                Inicio
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link to="/repuestos-camiones" className="hover:text-white">
                Repuestos de camiones
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-white">Guías de mantenimiento</span>
            </nav>
            <h1 className="mt-3 flex items-center gap-3 text-3xl font-extrabold md:text-4xl">
              <BookOpen className="h-7 w-7 shrink-0 md:h-8 md:w-8" />
              Guías de mantenimiento de camiones
            </h1>
            <p className="mt-4 max-w-3xl text-white/85 md:text-lg">
              Mantenimiento, síntomas y repuestos de camión explicados simple: cada cuánto cambiar
              filtros y aceites, cómo saber si los frenos, el embrague o el turbo están gastados, y
              qué revisar para no romper en ruta. Repuestos multimarca con código y aplicación.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-5xl px-4 py-10">
          <div className="grid gap-4 sm:grid-cols-2">
            {MANTENIMIENTO_CAMION.map((g) => (
              <Link
                key={g.slug}
                to="/repuestos-camiones/mantenimiento/$tema"
                params={{ tema: g.slug }}
                className="group flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
              >
                <span className="flex items-center gap-2 text-base font-bold text-zinc-900 group-hover:text-primary">
                  <BookOpen className="h-5 w-5 shrink-0 text-primary" /> {g.titulo}
                </span>
                <span className="mt-2 text-sm leading-relaxed text-zinc-500">{g.resumen}</span>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  Leer la guía <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>

          <a
            href="/repuestos-camiones"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <Truck className="h-4 w-4" /> Ver todo el catálogo de repuestos para camiones
          </a>
        </div>
      </main>
    </div>
  );
}

export function ldCamionGuiasHub(url: string) {
  const hub = `${SITE_URL}/repuestos-camiones`;
  return [
    ldBreadcrumb([
      { nome: "Inicio", url: `${SITE_URL}/` },
      { nome: "Repuestos de camiones", url: hub },
      { nome: "Guías de mantenimiento", url },
    ]),
    ldItemList(
      MANTENIMIENTO_CAMION.map((g) => ({ nome: g.titulo, url: `${hub}/mantenimiento/${g.slug}` })),
      "Guías de mantenimiento de camiones",
    ),
  ];
}

// JSON-LD: Article + BreadcrumbList + FAQPage (as perguntas aparecem de verdade na página).
export function ldCamionGuia(guia: GuiaCamion, url: string) {
  const hub = `${SITE_URL}/repuestos-camiones`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guia.titulo,
      description: guia.resumen,
      inLanguage: "es-UY",
      author: { "@type": "Organization", name: "AGRO PARTS" },
      publisher: { "@type": "Organization", name: "AGRO PARTS" },
      mainEntityOfPage: url,
    },
    ldBreadcrumb([
      { nome: "Inicio", url: `${SITE_URL}/` },
      { nome: "Repuestos de camiones", url: hub },
      { nome: "Guías", url: `${hub}/mantenimiento` },
      { nome: guia.titulo, url },
    ]),
    ...(guia.faq.length > 0 ? [ldFAQ(guia.faq)] : []),
  ];
}
