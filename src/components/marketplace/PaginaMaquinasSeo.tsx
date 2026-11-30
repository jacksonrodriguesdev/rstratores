import { Link } from "@tanstack/react-router";
import { ChevronRight, MapPin, Megaphone } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { MaquinaCard } from "@/components/marketplace/MaquinaCard";
import { CompararBar } from "@/components/marketplace/CompararBar";
import { useT } from "@/lib/idioma";
import type { AnuncioCard } from "@/lib/marketplace";
import { TIPOS_SEO, DEPTOS_SEO, type TipoSeo, type DeptoSeo } from "@/lib/seo-maquinas";

type Lista = { total: number; itens: AnuncioCard[] };

export function PaginaMaquinasSeo({
  tipo,
  depto,
  lista,
  conteoDeptos,
  conteoTipos,
}: {
  tipo: TipoSeo;
  depto?: DeptoSeo | null;
  lista: Lista;
  conteoDeptos: Record<string, number>;
  conteoTipos: Record<string, number>;
}) {
  const { idioma } = useT();
  const es = idioma !== "pt";
  const label = es ? tipo.es : tipo.pt;

  const deptosComAnuncios = DEPTOS_SEO.filter((d) => (conteoDeptos[d.nome] ?? 0) > 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Breadcrumbs */}
        <nav className="mb-3 flex flex-wrap items-center gap-1 text-xs text-slate-500">
          <Link to="/marketplace" className="hover:underline">
            Marketplace
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/maquinas/$tipo" params={{ tipo: tipo.slug }} className="hover:underline">
            {label}
          </Link>
          {depto && (
            <>
              <ChevronRight className="h-3 w-3" />
              <span className="text-slate-700">{depto.nome}</span>
            </>
          )}
        </nav>

        <h1 className="text-2xl font-extrabold text-slate-900 md:text-3xl">
          {label} {es ? "usados y nuevos" : "usados e novos"}{" "}
          {depto ? `en ${depto.nome}` : es ? "en Uruguay" : "no Uruguai"}
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">
          {es
            ? `Comprá y vendé ${label.toLowerCase()} ${depto ? `en ${depto.nome}` : "en todo Uruguay"}. ${lista.total} ${lista.total === 1 ? "máquina publicada" : "máquinas publicadas"} con contacto directo al vendedor por WhatsApp.`
            : `Compre e venda ${label.toLowerCase()} ${depto ? `em ${depto.nome}` : "em todo o Uruguai"}. ${lista.total} ${lista.total === 1 ? "máquina publicada" : "máquinas publicadas"} com contato direto por WhatsApp.`}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/marketplace"
            search={{ tipo: tipo.id, dep: depto?.nome } as never}
            className="rounded-full bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
          >
            {es ? "Ver con filtros" : "Ver com filtros"}
          </Link>
          <Link
            to="/panel"
            className="flex items-center gap-1.5 rounded-full border border-amber-400 bg-amber-400 px-4 py-2 text-sm font-bold text-[#06321b] hover:bg-amber-300"
          >
            <Megaphone className="h-4 w-4" /> {es ? "Publicar la tuya" : "Publicar a sua"}
          </Link>
        </div>

        {/* Grade */}
        {lista.itens.length === 0 ? (
          <div className="mt-6 rounded-2xl border bg-white p-10 text-center text-slate-500">
            {es
              ? `Todavía no hay ${label.toLowerCase()} ${depto ? `en ${depto.nome}` : ""}. ¡Sé el primero en publicar!`
              : `Ainda não há ${label.toLowerCase()} ${depto ? `em ${depto.nome}` : ""}. Seja o primeiro!`}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {lista.itens.map((a) => (
              <MaquinaCard key={a.id} a={a} es={es} />
            ))}
          </div>
        )}

        {/* Links internos: outras cidades */}
        {deptosComAnuncios.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-2 text-lg font-bold text-slate-800">
              {label} {es ? "por departamento" : "por departamento"}
            </h2>
            <div className="flex flex-wrap gap-2">
              {deptosComAnuncios.map((d) => (
                <Link
                  key={d.slug}
                  to="/maquinas/$tipo/$ciudad"
                  params={{ tipo: tipo.slug, ciudad: d.slug }}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    depto?.slug === d.slug
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                      : "bg-white text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <MapPin className="h-3 w-3" /> {d.nome}{" "}
                  <span className="text-slate-400">({conteoDeptos[d.nome]})</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Links internos: outros tipos */}
        <section className="mt-8">
          <h2 className="mb-2 text-lg font-bold text-slate-800">
            {es ? "Otros tipos de máquinas" : "Outros tipos de máquinas"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {TIPOS_SEO.filter((t) => t.id !== tipo.id && (conteoTipos[t.id] ?? 0) > 0).map((t) => (
              <Link
                key={t.slug}
                to="/maquinas/$tipo"
                params={{ tipo: t.slug }}
                className="rounded-full border bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                {es ? t.es : t.pt} <span className="text-slate-400">({conteoTipos[t.id]})</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <CompararBar es={es} />
    </div>
  );
}
