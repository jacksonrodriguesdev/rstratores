import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GitCompare, ChevronLeft, X, MessageCircle, Tractor } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { useT } from "@/lib/idioma";
import { compararFn, tipoLabel } from "@/lib/marketplace";
import { getComparar, removerComparar, EVENTO_COMPARAR } from "@/lib/comparar";

const urlFoto = (p: string | null) =>
  !p ? null : p.startsWith("http") || p.startsWith("/") ? p : `/uploads/${p}`;

export const Route = createFileRoute("/comparar")({
  head: () => ({ meta: [{ title: "Comparar máquinas | AGRO PARTS Marketplace" }] }),
  component: Pagina,
});

function Pagina() {
  const { idioma } = useT();
  const es = idioma !== "pt";
  const [maquinas, setMaquinas] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargar = () => {
    const ids = getComparar();
    if (!ids.length) {
      setMaquinas([]);
      setCargando(false);
      return;
    }
    compararFn({ data: { ids } })
      .then((r) => setMaquinas(r as any[]))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargar();
    const sync = () => cargar();
    window.addEventListener(EVENTO_COMPARAR, sync);
    return () => window.removeEventListener(EVENTO_COMPARAR, sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const quitar = (id: number) => {
    removerComparar(id);
    setMaquinas((xs) => xs.filter((m) => m.id !== id));
  };

  const precio = (m: any) =>
    m.precoConsultar || m.preco == null
      ? es
        ? "Consultar"
        : "Consultar"
      : `${m.moeda === "USD" ? "US$" : "$U"} ${m.preco.toLocaleString("es-UY")}`;

  const filas: Array<[string, (m: any) => string]> = [
    [es ? "Precio" : "Preço", precio],
    [es ? "Tipo" : "Tipo", (m) => tipoLabel(m.tipo, es ? "es" : "pt")],
    [es ? "Marca" : "Marca", (m) => m.marca || "—"],
    [es ? "Modelo" : "Modelo", (m) => m.modelo || "—"],
    [es ? "Año" : "Ano", (m) => (m.ano ? String(m.ano) : "—")],
    [
      es ? "Uso" : "Uso",
      (m) => (m.horasKm ? `${m.horasKm.toLocaleString("es-UY")} ${m.unidadeUso || "h"}` : "—"),
    ],
    [es ? "Potencia" : "Potência", (m) => m.potencia || "—"],
    [es ? "Estado" : "Estado", (m) => (m.condicao === "NUEVO" ? (es ? "Nuevo" : "Novo") : "Usado")],
    [
      es ? "Ubicación" : "Local",
      (m) => [m.cidade, m.departamento].filter(Boolean).join(", ") || "—",
    ],
    [es ? "Tienda" : "Loja", (m) => (m.empresa ? `@${m.empresa.handle}` : "—")],
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
        >
          <ChevronLeft className="h-4 w-4" />{" "}
          {es ? "Volver al marketplace" : "Voltar ao marketplace"}
        </Link>
        <h1 className="mt-2 flex items-center gap-2 text-xl font-extrabold text-slate-800 md:text-2xl">
          <GitCompare className="h-6 w-6 text-emerald-700" />
          {es ? "Comparar máquinas" : "Comparar máquinas"}
        </h1>

        {cargando ? (
          <p className="mt-6 text-slate-500">…</p>
        ) : maquinas.length < 2 ? (
          <div className="mt-6 rounded-2xl border bg-white p-10 text-center text-slate-500">
            <GitCompare className="mx-auto mb-2 h-10 w-10 text-slate-300" />
            {es
              ? "Agregá al menos 2 máquinas con el botón de comparar en los anuncios."
              : "Adicione ao menos 2 máquinas pelo botão de comparar nos anúncios."}
            <div className="mt-4">
              <Link
                to="/marketplace"
                className="inline-flex rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
              >
                {es ? "Ir al marketplace" : "Ir ao marketplace"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[520px] border-separate border-spacing-0">
              <thead>
                <tr>
                  <th className="w-28 bg-slate-50" />
                  {maquinas.map((m) => {
                    const wa = (m.empresa?.telefone_wa ?? "").replace(/\D/g, "");
                    return (
                      <th key={m.id} className="p-2 align-top">
                        <div className="relative rounded-xl border bg-white p-2">
                          <button
                            onClick={() => quitar(m.id)}
                            className="absolute right-1 top-1 rounded-full bg-black/55 p-1 text-white"
                            aria-label="quitar"
                          >
                            <X className="h-3 w-3" />
                          </button>
                          <Link to="/maquina/$id" params={{ id: String(m.id) }}>
                            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-100">
                              {urlFoto(m.foto) ? (
                                <img
                                  src={urlFoto(m.foto)!}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-slate-300">
                                  <Tractor className="h-8 w-8" />
                                </div>
                              )}
                            </div>
                            <p className="mt-1 line-clamp-2 text-left text-xs font-bold text-slate-800">
                              {m.titulo}
                            </p>
                          </Link>
                          {wa && (
                            <a
                              href={`https://wa.me/${wa}`}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="mt-1.5 flex items-center justify-center gap-1 rounded-lg bg-[#25D366] py-1.5 text-[11px] font-bold text-white"
                            >
                              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                            </a>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {filas.map(([label, fn], i) => (
                  <tr key={label} className={i % 2 ? "bg-slate-50/60" : ""}>
                    <td className="px-2 py-2 text-xs font-semibold text-slate-500">{label}</td>
                    {maquinas.map((m) => (
                      <td key={m.id} className="px-3 py-2 text-sm font-medium text-slate-800">
                        {fn(m)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
