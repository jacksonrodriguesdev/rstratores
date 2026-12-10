// Admin → Construtor de Páginas (novo CMS, port do Repuestos Avenida). Ver docs/CMS_BANNERS.md.
// Monta qualquer página (home, loja, produto…) com banners de templates: criar da galeria,
// ordenar, escolher país (Ambos/UY/BR), editar campos (formulário gerado do template),
// prévia es/pt e rascunho/publicar. Vai substituir /admin/homepage, /admin/construtor e
// /admin/banners (migração e aposentadoria na Fase 5).
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  Globe,
  LayoutTemplate,
  Loader2,
  Plus,
  Rocket,
  Save,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { CampoForm } from "@/components/admin/CampoForm";
import type { Campo as CampoHome } from "@/lib/blocos-home";
import {
  listBanners,
  listTemplates,
  createBanner,
  updateBanner,
  deleteBanner,
  reorderBanners,
} from "@/lib/banners/banners";
import {
  PAGINAS,
  PAGINA_ROTULO,
  type Banner,
  type BannerTemplate,
  type Campo as CampoTpl,
  type DadosBanner,
  type Idioma,
  type Pagina,
  type Pais,
  type TemplateConfig,
} from "@/lib/banners/tipos";
import { BannersDisplay, TEMPLATES_RENDERIZAVEIS } from "@/components/banners/BannersDisplay";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/cms")({
  component: CMS,
});

const PAIS_ROTULO: Record<Pais, string> = { ambos: "Ambos", UY: "🇺🇾 Uruguai", BR: "🇧🇷 Brasil" };
const PAIS_OPCOES: Pais[] = ["ambos", "UY", "BR"];

// Adaptador: campo do catálogo (vocabulário Avenida) → campo do CampoForm (blocos-home).
function paraCampoHome(c: CampoTpl): CampoHome {
  const base = { k: c.key, rotulo: c.label, ajuda: c.help };
  switch (c.type) {
    case "textarea":
      return { ...base, tipo: "textarea", bilingue: c.bilingue };
    case "url":
      return { ...base, tipo: "link", bilingue: c.bilingue };
    case "image":
      return { ...base, tipo: "imagem" };
    case "palette":
      return { ...base, tipo: "cor" };
    case "number":
      return { ...base, tipo: "numero" };
    case "datahora":
      return { ...base, tipo: "datahora" };
    case "bool":
      return { ...base, tipo: "bool" };
    case "select":
      return { ...base, tipo: "select", opcoes: c.options ?? [] };
    case "lista":
      return {
        ...base,
        tipo: "lista",
        campos: (c.fields ?? []).map(paraCampoHome),
        max: c.max ?? 10,
      };
    default:
      return { ...base, tipo: "texto", bilingue: c.bilingue };
  }
}

// Valores iniciais de um template (default de cada campo).
function defaultsDoTemplate(config: TemplateConfig): DadosBanner {
  const d: DadosBanner = {};
  for (const g of Object.values(config.groups))
    for (const f of g.fields) if (f.default !== undefined) d[f.key] = f.default;
  return d;
}

function CMS() {
  const qc = useQueryClient();
  const [pagina, setPagina] = useState<Pagina>("home");
  const [sel, setSel] = useState<number | null>(null);
  const [galeria, setGaleria] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  const { data: templates = [] } = useQuery({
    queryKey: ["banner-templates"],
    queryFn: () => listTemplates(),
  });
  const { data: banners = [], isLoading } = useQuery({
    queryKey: ["banners", pagina],
    queryFn: () => listBanners({ data: { page: pagina } }),
  });

  const [ordem, setOrdem] = useState<Banner[]>([]);
  useEffect(() => setOrdem([...banners].sort((a, b) => a.position - b.position)), [banners]);
  const atual = ordem.find((b) => b.id === sel) ?? null;
  const recarregar = () => qc.invalidateQueries({ queryKey: ["banners"] });

  const mover = async (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= ordem.length) return;
    const nova = [...ordem];
    [nova[i], nova[j]] = [nova[j], nova[i]];
    setOrdem(nova);
    try {
      await reorderBanners({
        data: { itens: nova.map((b, pos) => ({ id: b.id, position: pos })) },
      });
      recarregar();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const adicionar = async (t: BannerTemplate) => {
    setOcupado(true);
    try {
      const novo = await createBanner({
        data: {
          banner_template_id: t.id,
          internal_title: t.name,
          page: pagina,
          pais: "ambos",
          data: defaultsDoTemplate(t.config),
          status: "draft",
        },
      });
      setGaleria(false);
      recarregar();
      setSel(novo.id);
      toast.success("Banner criado como rascunho. Ajuste e publique quando estiver pronto.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setOcupado(false);
    }
  };

  const apagar = async (b: Banner) => {
    if (!confirm(`Apagar “${b.internal_title}”?`)) return;
    await deleteBanner({ data: { id: b.id } });
    if (sel === b.id) setSel(null);
    recarregar();
  };

  const porCategoria = useMemo(() => {
    const m = new Map<string, BannerTemplate[]>();
    for (const t of templates) {
      const cat = t.config.category || "Outros";
      if (!m.has(cat)) m.set(cat, []);
      m.get(cat)!.push(t);
    }
    return [...m.entries()];
  }, [templates]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-zinc-900">
            <LayoutTemplate className="h-6 w-6 text-primary" /> Construtor de Páginas
          </h1>
          <p className="text-sm text-zinc-500">
            Monte qualquer página com banners: ordene, escolha o país, edite textos (es e pt) e
            publique. Novo sistema — vai substituir Banners, Homepage e Construtor.
          </p>
        </div>
        <Button onClick={() => setGaleria(true)} className="gap-1.5">
          <Plus className="h-4 w-4" /> Adicionar banner
        </Button>
      </div>

      {/* Abas de página */}
      <div className="flex flex-wrap gap-1.5">
        {PAGINAS.map((p) => (
          <button
            key={p}
            onClick={() => {
              setPagina(p);
              setSel(null);
            }}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition",
              pagina === p
                ? "bg-primary text-white ring-primary"
                : "bg-white text-zinc-600 ring-zinc-200 hover:bg-zinc-50",
            )}
          >
            {PAGINA_ROTULO[p]}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
        {/* Lista ordenada da página */}
        <Card className="h-fit p-3">
          <p className="px-1 pb-2 text-xs font-bold uppercase text-zinc-500">
            {PAGINA_ROTULO[pagina]} — ordem (de cima para baixo)
          </p>
          {isLoading ? (
            <p className="flex items-center gap-2 p-3 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Carregando…
            </p>
          ) : (
            <ol className="space-y-1.5">
              {ordem.map((b, i) => (
                <li
                  key={b.id}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-2 py-2 ring-1 transition",
                    sel === b.id ? "bg-primary/5 ring-primary" : "ring-zinc-200 hover:bg-zinc-50",
                    b.status !== "published" && "opacity-60",
                  )}
                >
                  <span className="flex flex-col">
                    <button
                      onClick={() => mover(i, -1)}
                      disabled={i === 0}
                      className="text-zinc-400 hover:text-zinc-900 disabled:opacity-30"
                      aria-label="Subir"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => mover(i, 1)}
                      disabled={i === ordem.length - 1}
                      className="text-zinc-400 hover:text-zinc-900 disabled:opacity-30"
                      aria-label="Descer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </span>
                  <button
                    onClick={() => setSel(b.id)}
                    className="flex min-w-0 flex-1 flex-col text-left"
                  >
                    <span className="truncate text-sm font-semibold text-zinc-900">
                      {b.internal_title}
                    </span>
                    <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                      <span className="truncate">{b.template?.name ?? b.banner_template_id}</span>
                      <span className="rounded bg-zinc-100 px-1 font-semibold">
                        {PAIS_ROTULO[b.pais]}
                      </span>
                    </span>
                  </button>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                      b.status === "published"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700",
                    )}
                  >
                    {b.status === "published" ? "no ar" : "rascunho"}
                  </span>
                </li>
              ))}
              {!ordem.length && (
                <li className="p-3 text-sm text-zinc-500">Nenhum banner nesta página ainda.</li>
              )}
            </ol>
          )}
        </Card>

        {/* Editor */}
        <div className="min-w-0">
          {!atual ? (
            <Card className="flex flex-col items-center justify-center gap-3 p-10 text-center text-sm text-zinc-500">
              <LayoutTemplate className="h-10 w-10 text-zinc-300" />
              Escolha um banner na lista para editar, ou adicione um da galeria.
            </Card>
          ) : (
            <Editor
              key={atual.id}
              banner={atual}
              aoSalvar={recarregar}
              aoApagar={() => apagar(atual)}
            />
          )}
        </div>
      </div>

      {/* Galeria de templates */}
      <Dialog open={galeria} onOpenChange={setGaleria}>
        <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Adicionar banner em “{PAGINA_ROTULO[pagina]}”</DialogTitle>
            <DialogDescription>
              Escolha um modelo. Ele nasce como rascunho (não aparece no site) até você publicar.
            </DialogDescription>
          </DialogHeader>
          {porCategoria.length === 0 ? (
            <p className="p-4 text-sm text-zinc-500">
              Nenhum template no banco ainda. Rode o seed:{" "}
              <code>node --env-file=.env --import tsx scripts/seed-banner-templates.ts</code>
            </p>
          ) : (
            porCategoria.map(([cat, lista]) => (
              <div key={cat} className="space-y-2">
                <p className="text-xs font-bold uppercase text-zinc-500">{cat}</p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {lista.map((t) => {
                    const temRender = TEMPLATES_RENDERIZAVEIS.includes(t.key);
                    return (
                      <button
                        key={t.id}
                        disabled={ocupado}
                        onClick={() => adicionar(t)}
                        className="flex flex-col gap-1 rounded-2xl p-4 text-left ring-1 ring-zinc-200 transition hover:bg-primary/5 hover:ring-primary disabled:opacity-50"
                      >
                        <span className="font-bold text-zinc-900">{t.name}</span>
                        <span className="text-xs text-zinc-500">{t.config.description}</span>
                        {!temRender && (
                          <span className="mt-1 w-fit rounded bg-amber-100 px-1.5 text-[10px] font-semibold text-amber-700">
                            render ainda não portado
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ------------------------------------------------------------------ Editor de um banner
function Editor({
  banner,
  aoSalvar,
  aoApagar,
}: {
  banner: Banner;
  aoSalvar: () => void;
  aoApagar: () => void;
}) {
  const template = banner.template;
  const [titulo, setTitulo] = useState(banner.internal_title);
  const [pais, setPais] = useState<Pais>(banner.pais);
  const [data, setData] = useState<DadosBanner>(banner.data);
  const [salvando, setSalvando] = useState(false);
  const [previewIdioma, setPreviewIdioma] = useState<Idioma>("es");

  const inicial = useMemo(
    () => JSON.stringify({ t: banner.internal_title, p: banner.pais, d: banner.data }),
    [banner],
  );
  const mudou = JSON.stringify({ t: titulo, p: pais, d: data }) !== inicial;
  const temRender = !!template && TEMPLATES_RENDERIZAVEIS.includes(template.key);

  const salvar = async (status: "draft" | "published") => {
    setSalvando(true);
    try {
      await updateBanner({
        data: { id: banner.id, internal_title: titulo, pais, data, status },
      });
      toast.success(status === "published" ? "Publicado — já aparece no site." : "Rascunho salvo.");
      aoSalvar();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSalvando(false);
    }
  };

  if (!template)
    return <Card className="p-6 text-sm text-zinc-500">Template do banner não encontrado.</Card>;

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold text-zinc-900">{template.name}</h2>
            <p className="text-xs text-zinc-500">{template.config.description}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" className="gap-1 text-red-600" onClick={aoApagar}>
              <Trash2 className="h-4 w-4" /> Apagar
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => salvar("draft")}
              disabled={salvando}
            >
              <Save className="h-4 w-4" /> Salvar rascunho
            </Button>
            <Button
              size="sm"
              className="gap-1.5"
              onClick={() => salvar("published")}
              disabled={salvando}
            >
              {salvando ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Rocket className="h-4 w-4" />
              )}{" "}
              Publicar
            </Button>
          </div>
        </div>

        {/* Metadados: título interno + país */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold text-zinc-700">
              Título interno (só no admin)
            </span>
            <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} className="mt-1" />
          </label>
          <label className="block">
            <span className="flex items-center gap-1 text-sm font-semibold text-zinc-700">
              <Globe className="h-3.5 w-3.5" /> País
            </span>
            <div className="mt-1 flex gap-1.5">
              {PAIS_OPCOES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPais(p)}
                  className={cn(
                    "flex-1 rounded-lg px-2 py-2 text-sm font-semibold ring-1 transition",
                    pais === p
                      ? "bg-primary/10 text-primary ring-primary"
                      : "ring-zinc-200 hover:bg-zinc-50",
                  )}
                >
                  {PAIS_ROTULO[p]}
                </button>
              ))}
            </div>
          </label>
        </div>

        {/* Campos do template, por grupo */}
        <div className="mt-5 space-y-5">
          {Object.entries(template.config.groups).map(([gk, g]) => (
            <div key={gk}>
              <p className="mb-2 border-b pb-1 text-sm font-bold text-zinc-800">{g.label}</p>
              {g.description && <p className="mb-2 text-xs text-zinc-500">{g.description}</p>}
              <div className="grid gap-4 md:grid-cols-2">
                {g.fields.map((f) => (
                  <CampoForm
                    key={f.key}
                    campo={paraCampoHome(f)}
                    valor={data[f.key]}
                    valorPt={data[`${f.key}_pt`]}
                    aoMudar={(k, v) => setData((o) => ({ ...o, [k]: v }))}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Prévia */}
      <Card className="overflow-hidden p-0">
        <div className="flex items-center gap-2 border-b bg-zinc-50 px-4 py-2 text-xs font-bold uppercase text-zinc-500">
          <Eye className="h-4 w-4" /> Prévia
          <div className="ml-2 flex gap-1 normal-case">
            {(["es", "pt"] as const).map((i) => (
              <button
                key={i}
                onClick={() => setPreviewIdioma(i)}
                className={cn(
                  "rounded px-2 py-0.5 font-semibold",
                  previewIdioma === i ? "bg-primary text-white" : "bg-white ring-1 ring-zinc-200",
                )}
              >
                {i === "es" ? "🇺🇾 ES" : "🇧🇷 PT"}
              </button>
            ))}
          </div>
          {mudou && <span className="ml-auto normal-case text-amber-700">não salvo</span>}
        </div>
        <div className="bg-zinc-100 p-3 md:p-4">
          {temRender ? (
            <BannersDisplay
              banners={[{ ...banner, data, pais, internal_title: titulo }]}
              idioma={previewIdioma}
            />
          ) : (
            <p className="p-6 text-center text-sm text-zinc-500">
              O componente de render deste tipo ainda não foi portado. Os dados já são salvos; a
              prévia aparece quando o componente entrar.
            </p>
          )}
        </div>
      </Card>

      <a href="/" target="_blank" rel="noreferrer" className="inline-block">
        <Button variant="outline" size="sm" className="gap-1.5">
          <ExternalLink className="h-4 w-4" /> Ver o site
        </Button>
      </a>
    </div>
  );
}
