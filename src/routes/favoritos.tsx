import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { Heart, ChevronLeft } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { MaquinaCard } from "@/components/marketplace/MaquinaCard";
import { CompararBar } from "@/components/marketplace/CompararBar";
import { useT } from "@/lib/idioma";
import { meusFavoritosFn } from "@/lib/marketplace";

export const Route = createFileRoute("/favoritos")({
  loader: async () => {
    const r = await meusFavoritosFn();
    if (!r.logado) throw redirect({ to: "/login", search: { redirect: "/favoritos" } as never });
    return r;
  },
  head: () => ({ meta: [{ title: "Mis favoritos | AGRO PARTS Marketplace" }] }),
  component: Pagina,
});

function Pagina() {
  const { itens } = Route.useLoaderData();
  const { idioma } = useT();
  const es = idioma !== "pt";

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
        >
          <ChevronLeft className="h-4 w-4" />{" "}
          {es ? "Volver al marketplace" : "Voltar ao marketplace"}
        </Link>

        <h1 className="mt-2 flex items-center gap-2 text-xl font-extrabold text-slate-800 md:text-2xl">
          <Heart className="h-6 w-6 fill-red-500 text-red-500" />
          {es ? "Mis favoritos" : "Meus favoritos"}
        </h1>
        <p className="mb-4 text-sm text-slate-500">
          {es
            ? "Las máquinas que guardaste para ver después."
            : "As máquinas que você guardou para ver depois."}
        </p>

        {itens.length === 0 ? (
          <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">
            <Heart className="mx-auto mb-2 h-10 w-10 text-slate-300" />
            {es
              ? "Todavía no guardaste ninguna máquina. Tocá el corazón en los anuncios."
              : "Você ainda não guardou nenhuma máquina. Toque no coração nos anúncios."}
            <div className="mt-4">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
              >
                {es ? "Explorar máquinas" : "Explorar máquinas"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {itens.map((a) => (
              <MaquinaCard key={a.id} a={a} es={es} favInicial />
            ))}
          </div>
        )}
      </main>
      <CompararBar es={es} />
    </div>
  );
}
