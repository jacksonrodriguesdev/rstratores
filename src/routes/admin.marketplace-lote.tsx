import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Upload, Loader2, CheckCircle2, ArrowLeft, ListPlus } from "lucide-react";
import { admListarEmpresasFn, admCriarLoteFn, TIPOS_MAQUINA } from "@/lib/marketplace";

export const Route = createFileRoute("/admin/marketplace-lote")({
  loader: async () => {
    const empresas = await admListarEmpresasFn({ data: {} });
    return { empresas };
  },
  head: () => ({ meta: [{ title: "Anuncios en lote | Admin" }] }),
  component: Pagina,
});

// Parser CSV simples (respeita aspas).
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = "";
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQ = false;
      } else field += c;
    } else if (c === '"') inQ = true;
    else if (c === ",") {
      cur.push(field);
      field = "";
    } else if (c === "\n") {
      cur.push(field);
      rows.push(cur);
      cur = [];
      field = "";
    } else if (c !== "\r") field += c;
  }
  if (field.length || cur.length) {
    cur.push(field);
    rows.push(cur);
  }
  return rows.filter((r) => r.some((x) => x.trim()));
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const COLS: Record<string, string> = {
  titulo: "titulo",
  título: "titulo",
  tipo: "tipo",
  marca: "marca",
  modelo: "modelo",
  ano: "ano",
  año: "ano",
  uso: "uso",
  horas: "uso",
  km: "uso",
  unidad: "unidad",
  unidade: "unidad",
  precio: "precio",
  preco: "precio",
  preço: "precio",
  moneda: "moeda",
  moeda: "moeda",
  departamento: "departamento",
  ciudad: "cidade",
  cidade: "cidade",
  descripcion: "descricao",
  descrição: "descricao",
  descricao: "descricao",
  video: "video",
  fotos: "fotos",
  imagenes: "fotos",
  imagens: "fotos",
};

function tipoId(v: string) {
  const n = norm(v);
  const t = TIPOS_MAQUINA.find(
    (x) => x.id === n || norm(x.es) === n || norm(x.pt) === n || norm(x.es).startsWith(n),
  );
  return t?.id ?? "otro";
}

const EJEMPLO = `titulo,tipo,marca,modelo,ano,uso,unidad,precio,moneda,departamento,ciudad,descripcion,fotos
Tractor John Deere 6110J,tractor,John Deere,6110J,2018,3200,h,48000,USD,Salto,Salto,Único dueño. Cubiertas 80%.,https://ejemplo.com/foto1.jpg|https://ejemplo.com/foto2.jpg
Cosechadora New Holland TC57,cosechadora,New Holland,TC57,2012,5100,h,72000,USD,Paysandú,Paysandú,Revisada.,https://ejemplo.com/tc57.jpg`;

function Pagina() {
  const { empresas } = Route.useLoaderData();
  const [empresaId, setEmpresaId] = useState<number | "">("");
  const [csv, setCsv] = useState("");
  const [filas, setFilas] = useState<any[]>([]);
  const [rascunho, setRascunho] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<{ criados: number; erros: string[] } | null>(null);
  const [erro, setErro] = useState("");

  const analizar = () => {
    setErro("");
    setResultado(null);
    const rows = parseCSV(csv);
    if (rows.length < 2) return setErro("Pegá al menos un encabezado y una fila.");
    const header = rows[0].map((h) => COLS[norm(h)] ?? norm(h));
    const out = rows.slice(1).map((r) => {
      const o: any = {};
      header.forEach((h, i) => (o[h] = (r[i] ?? "").trim()));
      const uso = o.uso ? Number(String(o.uso).replace(/\D/g, "")) : null;
      return {
        titulo: o.titulo ?? "",
        tipo: tipoId(o.tipo ?? ""),
        marca: o.marca || null,
        modelo: o.modelo || null,
        ano: o.ano ? Number(String(o.ano).replace(/\D/g, "")) : null,
        horas_km: uso || null,
        unidade_uso: o.unidad || (uso ? "h" : null),
        preco: o.precio ? Number(String(o.precio).replace(/[^\d.]/g, "")) : null,
        moeda: (o.moeda || "USD").toUpperCase() === "UYU" ? "UYU" : "USD",
        departamento: o.departamento || null,
        cidade: o.cidade || null,
        descricao: o.descricao || null,
        video_url: o.video || null,
        fotos: (o.fotos || "")
          .split(/[|;]/)
          .map((x: string) => x.trim())
          .filter(Boolean),
      };
    });
    setFilas(out.filter((f) => f.titulo));
  };

  const crear = async () => {
    if (!empresaId) return setErro("Elegí la tienda.");
    if (!filas.length) return setErro("No hay filas para crear.");
    setEnviando(true);
    setErro("");
    try {
      const r = await admCriarLoteFn({
        data: { empresaId: Number(empresaId), filas, rascunho },
      });
      if ("erro" in r && r.erro) setErro(r.erro);
      else setResultado({ criados: (r as any).criados, erros: (r as any).erros ?? [] });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div>
      <Link
        to="/admin/marketplace"
        search={{ aba: "anuncios" }}
        className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Volver al marketplace
      </Link>
      <h1 className="flex items-center gap-2 text-2xl font-black text-foreground">
        <ListPlus className="h-6 w-6 text-primary" /> Anuncios en lote
      </h1>
      <p className="mb-5 text-sm text-muted-foreground">
        Creá muchas máquinas de una vez a partir de un CSV (planilla exportada como CSV).
      </p>

      <div className="space-y-4 rounded-2xl border bg-card p-5">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Tienda (se publican bajo esta tienda)
          </label>
          <select
            value={empresaId}
            onChange={(e) => setEmpresaId(e.target.value ? Number(e.target.value) : "")}
            className="w-full rounded-lg border bg-card px-3 py-2 text-sm md:w-96"
          >
            <option value="">— Elegí una tienda —</option>
            {empresas.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nome} (@{e.handle})
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              CSV (encabezado + filas)
            </label>
            <button
              onClick={() => setCsv(EJEMPLO)}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Cargar ejemplo
            </button>
          </div>
          <textarea
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
            placeholder="titulo,tipo,marca,modelo,ano,uso,unidad,precio,moneda,departamento,ciudad,descripcion,fotos"
            className="h-48 w-full rounded-lg border bg-card px-3 py-2 font-mono text-xs"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Columnas: titulo, tipo
            (tractor/cosechadora/pulverizadora/implemento/sembradora/camion/otro), marca, modelo,
            ano, uso, unidad (h/km), precio, moneda (USD/UYU), departamento, ciudad, descripcion,
            fotos (URLs separadas por “|”). Dejá precio vacío para “a consultar”.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={analizar}
            className="flex items-center gap-1.5 rounded-full border bg-card px-4 py-2 text-sm font-bold text-foreground hover:bg-muted"
          >
            <Upload className="h-4 w-4" /> Analizar
          </button>
          {filas.length > 0 && (
            <>
              <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={rascunho}
                  onChange={(e) => setRascunho(e.target.checked)}
                />
                Crear como borrador
              </label>
              <button
                onClick={crear}
                disabled={enviando || !empresaId}
                className="flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-sm font-bold text-white hover:brightness-95 disabled:opacity-60"
              >
                {enviando ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Crear {filas.length} anuncios
              </button>
            </>
          )}
        </div>

        {erro && <p className="text-sm font-semibold text-red-600">{erro}</p>}

        {resultado && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
            <p className="font-bold text-emerald-800">✅ {resultado.criados} anuncios creados.</p>
            {resultado.erros.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-xs text-red-600">
                {resultado.erros.slice(0, 20).map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {filas.length > 0 && !resultado && (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-xs">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="px-2 py-1.5">Título</th>
                  <th className="px-2 py-1.5">Tipo</th>
                  <th className="px-2 py-1.5">Marca</th>
                  <th className="px-2 py-1.5">Año</th>
                  <th className="px-2 py-1.5">Precio</th>
                  <th className="px-2 py-1.5">Lugar</th>
                  <th className="px-2 py-1.5">Fotos</th>
                </tr>
              </thead>
              <tbody>
                {filas.slice(0, 50).map((f, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-2 py-1.5 font-semibold">{f.titulo}</td>
                    <td className="px-2 py-1.5">{f.tipo}</td>
                    <td className="px-2 py-1.5">{f.marca ?? "—"}</td>
                    <td className="px-2 py-1.5">{f.ano ?? "—"}</td>
                    <td className="px-2 py-1.5">
                      {f.preco != null ? `${f.moeda} ${f.preco}` : "Consultar"}
                    </td>
                    <td className="px-2 py-1.5">
                      {[f.cidade, f.departamento].filter(Boolean).join(", ") || "—"}
                    </td>
                    <td className="px-2 py-1.5">{f.fotos.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filas.length > 50 && (
              <p className="p-2 text-center text-xs text-muted-foreground">
                … y {filas.length - 50} más
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
