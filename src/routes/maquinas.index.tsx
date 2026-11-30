import { createFileRoute, Link } from "@tanstack/react-router";
import { Tractor, Truck, ChevronRight, Megaphone, Store } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { MaquinaCard } from "@/components/marketplace/MaquinaCard";
import { CompararBar } from "@/components/marketplace/CompararBar";
import { VistoReciente } from "@/components/marketplace/VistoReciente";
import { Recomendadas } from "@/components/marketplace/Recomendadas";
import { useT } from "@/lib/idioma";
import { SITE_URL } from "@/lib/site";
import { listarAnunciosFn, conteoTiposFn } from "@/lib/marketplace";
import { TIPOS_SEO } from "@/lib/seo-maquinas";

export const Route = createFileRoute("/maquinas/")({
  loader: async () => {
    const [recientes, conteoTipos] = await Promise.all([
      listarAnunciosFn({ data: { orden: "recientes", porPagina: 8 } }),
      conteoTiposFn(),
    ]);
    return { recientes, conteoTipos };
  },
  head: () => {
    const url = `${SITE_URL}/maquinas`;
    const titulo = "Máquinas agrícolas usadas y nuevas en Uruguay | AGRO PARTS Marketplace";
    const desc =
      "Tractores, cosechadoras, pulverizadoras, sembradoras, implementos y camiones usados y nuevos en todo Uruguay. Marketplace de AGRO PARTS con contacto directo al vendedor.";
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { property: "og:title", content: titulo },
        { property: "og:description", content: desc },
      ],
    };
  },
  component: Pagina,
});

function Pagina() {
  const { recientes, conteoTipos } = Route.useLoaderData();
  const { idioma } = useT();
  const es = idioma !== "pt";

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Hero */}
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-900 p-6 text-white md:p-10">
          <h1 className="max-w-3xl text-2xl font-extrabold leading-tight md:text-4xl">
            {es
              ? "Máquinas agrícolas usadas y nuevas en todo Uruguay"
              : "Máquinas agrícolas usadas e novas em todo o Uruguai"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-50/90 md:text-base">
            {es
              ? "Tractores, cosechadoras, pulverizadoras, sembradoras, implementos y camiones. Contacto directo con el vendedor."
              : "Tratores, colheitadeiras, pulverizadores, plantadeiras, implementos e caminhões. Contato direto com o vendedor."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/marketplace"
              className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
            >
              {es ? "Explorar máquinas" : "Explorar máquinas"}
            </Link>
            <Link
              to="/panel"
              className="flex items-center gap-1.5 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-bold text-[#06321b] hover:bg-amber-300"
            >
              <Megaphone className="h-4 w-4" /> {es ? "Publicar gratis" : "Publicar grátis"}
            </Link>
          </div>
        </div>

        {/* Grade de tipos */}
        <h2 className="mb-3 mt-8 text-lg font-bold text-slate-800">
          {es ? "Por tipo de máquina" : "Por tipo de máquina"}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {TIPOS_SEO.map((t) => (
            <Link
              key={t.slug}
              to="/maquinas/$tipo"
              params={{ tipo: t.slug }}
              className="group flex items-center gap-3 rounded-2xl border bg-white p-4 shadow-sm transition hover:border-emerald-400 hover:shadow"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                {t.id === "camion" ? (
                  <Truck className="h-6 w-6" />
                ) : (
                  <Tractor className="h-6 w-6" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold text-slate-800">{es ? t.es : t.pt}</span>
                <span className="text-xs text-slate-500">
                  {conteoTipos[t.id] ?? 0} {es ? "publicadas" : "publicadas"}
                </span>
              </span>
              <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-slate-300 group-hover:text-emerald-500" />
            </Link>
          ))}
        </div>

        {/* Recém-publicadas */}
        {recientes.itens.length > 0 && (
          <section className="mt-10">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {es ? "Recién publicadas" : "Recém-publicadas"}
              </h2>
              <Link
                to="/marketplace"
                className="flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
              >
                {es ? "Ver todas" : "Ver todas"} <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {recientes.itens.map((a) => (
                <MaquinaCard key={a.id} a={a} es={es} />
              ))}
            </div>
          </section>
        )}

        <Recomendadas es={es} />

        <VistoReciente es={es} />

        <div className="mt-10 flex items-center justify-center gap-2 rounded-2xl border bg-white p-6 text-center text-sm text-slate-600">
          <Store className="h-5 w-5 text-emerald-700" />
          {es
            ? "¿Vendés maquinaria? Creá tu vidriera gratis y publicá tus máquinas."
            : "Vende maquinário? Crie sua vitrine grátis e publique suas máquinas."}
          <Link to="/panel" className="font-bold text-emerald-700 hover:underline">
            {es ? "Empezar" : "Começar"}
          </Link>
        </div>
      </main>
      <CompararBar es={es} />
    </div>
  );
}
