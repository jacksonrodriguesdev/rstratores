import { useState } from "react";
import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { Bell, Trash2, ChevronLeft, Plus } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { useT } from "@/lib/idioma";
import { misAlertasFn, borrarAlertaFn, tipoLabel } from "@/lib/marketplace";

export const Route = createFileRoute("/alertas")({
  loader: async () => {
    const r = await misAlertasFn();
    if (!r.logado) throw redirect({ to: "/login", search: { redirect: "/alertas" } as never });
    return r;
  },
  head: () => ({ meta: [{ title: "Mis alertas | AGRO PARTS Marketplace" }] }),
  component: Pagina,
});

function Pagina() {
  const data = Route.useLoaderData();
  const { idioma } = useT();
  const es = idioma !== "pt";
  const [itens, setItens] = useState(data.itens);

  const borrar = async (id: number) => {
    await borrarAlertaFn({ data: { id } });
    setItens((xs) => xs.filter((a) => a.id !== id));
  };

  const descr = (a: (typeof itens)[number]) =>
    [
      a.tipo && tipoLabel(a.tipo, es ? "es" : "pt"),
      a.marca,
      a.departamento,
      a.precoMax && `≤ US$ ${a.precoMax.toLocaleString("es-UY")}`,
      a.q && `"${a.q}"`,
    ]
      .filter(Boolean)
      .join(" · ") || (es ? "Todas las máquinas" : "Todas as máquinas");

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
        >
          <ChevronLeft className="h-4 w-4" />{" "}
          {es ? "Volver al marketplace" : "Voltar ao marketplace"}
        </Link>

        <h1 className="mt-2 flex items-center gap-2 text-xl font-extrabold text-slate-800 md:text-2xl">
          <Bell className="h-6 w-6 text-emerald-700" />
          {es ? "Mis alertas de búsqueda" : "Meus alertas de busca"}
        </h1>
        <p className="mb-4 text-sm text-slate-500">
          {es
            ? "Te avisamos por notificación cuando entre una máquina que coincide."
            : "Avisamos por notificação quando entrar uma máquina que combina."}
        </p>

        {itens.length === 0 ? (
          <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">
            <Bell className="mx-auto mb-2 h-10 w-10 text-slate-300" />
            {es
              ? "Todavía no tenés alertas. Filtrá en el marketplace y tocá “Crear alerta”."
              : "Você ainda não tem alertas. Filtre no marketplace e toque em “Criar alerta”."}
            <div className="mt-4">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
              >
                <Plus className="h-4 w-4" /> {es ? "Crear una alerta" : "Criar um alerta"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {itens.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-3 rounded-xl border bg-white p-3 shadow-sm"
              >
                <Bell className="h-5 w-5 shrink-0 text-emerald-600" />
                <p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700">
                  {descr(a)}
                </p>
                <button
                  onClick={() => borrar(a.id)}
                  title={es ? "Eliminar" : "Remover"}
                  className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
