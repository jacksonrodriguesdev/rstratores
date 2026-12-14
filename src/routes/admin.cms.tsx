// Admin → Construtor de Páginas (novo CMS, port do Repuestos Avenida). Ver docs/CMS_BANNERS.md.
// Construtor VISUAL: a página é montada ao vivo no "canvas" (todos os banners empilhados, em
// tamanho real). Clique num banner para selecioná-lo e edite no painel lateral — país
// (Ambos/UY/BR), textos es/pt, campos do modelo — e o preview atualiza enquanto você digita.
// Reordenar pelas setas no banner, Desktop/Mobile + es/pt no topo, rascunho/publicar.
// Vai substituir /admin/homepage, /admin/construtor e /admin/banners (Fase 5).
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Globe,
  LayoutTemplate,
  Loader2,
  Monitor,
  MousePointerClick,
  Plus,
  Power,
  Rocket,
  Save,
  Smartphone,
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
  getHomeCmsAtivo,
  setHomeCmsAtivo,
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
const POPUPS = new Set(["popup_banner", "split_popup_banner"]);

type EditState = { titulo: string; pais: Pais; data: DadosBanner };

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
  const [vista, setVista] = useState<"desktop" | "mobile">("desktop");
  const [idioma, setIdioma] = useState<Idioma>("es");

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

  // Interruptor da home: liga o CMS novo e desliga o Construtor antigo (evita conflito).
  const { data: homeCmsAtivo = false } = useQuery({
    queryKey: ["home-cms-ativo"],
    queryFn: () => getHomeCmsAtivo(),
  });
  const alternarHomeCms = async () => {
    const novo = !homeCmsAtivo;
    if (
      !confirm(
        novo
          ? "Ligar a home pelo CMS? A home do site passa a ser montada pelos banners publicados aqui (página Home) e o Construtor antigo deixa de aparecer."
          : "Desligar a home pelo CMS? A home volta a ser montada pelo Construtor antigo.",
      )
    )
      return;
    setOcupado(true);
    try {
      await setHomeCmsAtivo({ data: { ativo: novo } });
      qc.invalidateQueries({ queryKey: ["home-cms-ativo"] });
      toast.success(novo ? "Home agora é montada pelo CMS." : "Home voltou ao Construtor antigo.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setOcupado(false);
    }
  };

  // Edição ao vivo do banner selecionado: o canvas renderiza estes valores enquanto você digita.
  const [edit, setEdit] = useState<EditState | null>(null);
  useEffect(() => {
    if (atual) setEdit({ titulo: atual.internal_title, pais: atual.pais, data: atual.data });
    else setEdit(null);
    // só re-inicia quando muda o banner selecionado
  }, [atual?.id]);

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
    <div className="space-y-4">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-zinc-900">
            <LayoutTemplate className="h-6 w-6 text-primary" /> Construtor de Páginas
          </h1>
          <p className="text-sm text-zinc-500">
            Monte a página ao vivo: clique num banner para editar, reordene pelas setas e publique.
          </p>
        </div>
        <Button onClick={() => setGaleria(true)} className="gap-1.5">
          <Plus className="h-4 w-4" /> Adicionar banner
        </Button>
      </div>

      {/* Interruptor da home: liga o CMS novo e desliga o Construtor antigo (sem conflito) */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 ring-1",
          homeCmsAtivo ? "bg-emerald-50 ring-emerald-200" : "bg-amber-50 ring-amber-200",
        )}
      >
        <div className="flex items-start gap-2.5">
          <Power
            className={cn("mt-0.5 h-5 w-5", homeCmsAtivo ? "text-emerald-600" : "text-amber-600")}
          />
          <div>
            <p className="text-sm font-bold text-zinc-900">
              Home do site:{" "}
              {homeCmsAtivo ? "montada por este CMS" : "montada pelo Construtor antigo"}
            </p>
            <p className="text-xs text-zinc-600">
              {homeCmsAtivo
                ? "Os banners publicados na página Home aparecem no site. O Construtor antigo está desligado."
                : "Quando a nova home estiver pronta, ligue aqui: o site passa a usar os banners deste CMS e o Construtor antigo é desligado automaticamente."}
            </p>
          </div>
        </div>
        <Button
          onClick={alternarHomeCms}
          disabled={ocupado}
          variant={homeCmsAtivo ? "outline" : "default"}
          className="gap-1.5"
        >
          <Power className="h-4 w-4" />
          {homeCmsAtivo ? "Desligar (voltar ao antigo)" : "Ligar a home pelo CMS"}
        </Button>
      </div>

      {/* Barra: abas de página + Desktop/Mobile + ES/PT */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5 rounded-lg bg-zinc-100 p-0.5">
            <Seg ativo={vista === "desktop"} onClick={() => setVista("desktop")}>
              <Monitor className="h-3.5 w-3.5" /> Desktop
            </Seg>
            <Seg ativo={vista === "mobile"} onClick={() => setVista("mobile")}>
              <Smartphone className="h-3.5 w-3.5" /> Mobile
            </Seg>
          </div>
          <div className="flex gap-0.5 rounded-lg bg-zinc-100 p-0.5">
            <Seg ativo={idioma === "es"} onClick={() => setIdioma("es")}>
              🇺🇾 ES
            </Seg>
            <Seg ativo={idioma === "pt"} onClick={() => setIdioma("pt")}>
              🇧🇷 PT
            </Seg>
          </div>
        </div>
      </div>

      {/* Construtor: canvas ao vivo + painel de edição */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        {/* CANVAS — a página sendo montada */}
        <div className="rounded-2xl bg-zinc-200/60 p-3 ring-1 ring-zinc-200 md:p-5">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-20 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Carregando…
            </div>
          ) : ordem.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-zinc-300 bg-white/70 py-20 text-center">
              <LayoutTemplate className="h-10 w-10 text-zinc-300" />
              <p className="text-sm text-zinc-500">
                Nenhum banner em “{PAGINA_ROTULO[pagina]}”. Adicione o primeiro.
              </p>
              <Button onClick={() => setGaleria(true)} className="gap-1.5">
                <Plus className="h-4 w-4" /> Adicionar banner
              </Button>
            </div>
          ) : (
            <PreviewFiel
              banners={ordem.map((b) =>
                b.id === sel && edit
                  ? { ...b, internal_title: edit.titulo, pais: edit.pais, data: edit.data }
                  : b,
              )}
              idioma={idioma}
              largura={vista === "mobile" ? 390 : 1280}
              vista={vista}
              sel={sel}
              onSelecionar={setSel}
              onSubir={(i) => mover(i, -1)}
              onDescer={(i) => mover(i, 1)}
              onApagar={(b) => apagar(b)}
            />
          )}
        </div>

        {/* PAINEL — edição do banner selecionado */}
        <aside className="lg:sticky lg:top-2">
          {atual && edit ? (
            <EditorPanel
              key={atual.id}
              banner={atual}
              edit={edit}
              setEdit={setEdit}
              aoSalvar={recarregar}
              aoApagar={() => apagar(atual)}
            />
          ) : (
            <Card className="flex flex-col items-center justify-center gap-3 p-10 text-center text-sm text-zinc-500">
              <MousePointerClick className="h-9 w-9 text-zinc-300" />
              Clique num banner no preview para editar, ou adicione um da galeria.
            </Card>
          )}
        </aside>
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

// ------------------------------------------------------------------ Segmento (toggle)
function Seg({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition",
        ativo ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800",
      )}
    >
      {children}
    </button>
  );
}

// ------------------------------------------------------------------ Banner no canvas
function CanvasBtn({
  rotulo,
  onClick,
  disabled,
  perigo,
  children,
}: {
  rotulo: string;
  onClick: () => void;
  disabled?: boolean;
  perigo?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      title={rotulo}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      disabled={disabled}
      className={cn(
        "rounded-md bg-white/95 p-1.5 shadow ring-1 ring-zinc-200 transition hover:bg-white disabled:opacity-30",
        perigo ? "text-red-600 hover:text-red-700" : "text-zinc-700",
      )}
    >
      {children}
    </button>
  );
}

// Render fiel de um banner (o que aparece no site), usado dentro do iframe de prévia.
function RenderFiel({ banner, idioma }: { banner: Banner; idioma: Idioma }) {
  const key = banner.template?.key;
  const ehPopup = !!key && POPUPS.has(key);
  const temRender = !!key && TEMPLATES_RENDERIZAVEIS.includes(key);
  return (
    <div className={cn(banner.status !== "published" && "opacity-60")}>
      {ehPopup ? (
        <div className="bg-zinc-800 px-4 py-8 text-center text-sm font-semibold text-white">
          Pop-up — aparece sobre o site (não entra no fluxo da página)
        </div>
      ) : temRender ? (
        <BannersDisplay banners={[banner]} idioma={idioma} />
      ) : (
        <div className="px-4 py-10 text-center text-sm text-zinc-500">
          Render deste modelo ainda não portado. Os dados são salvos normalmente.
        </div>
      )}
    </div>
  );
}

// Prévia FIEL: renderiza a página num iframe com a largura real do dispositivo (1280 desktop /
// 390 mobile) e escala para caber na coluna. Dentro do iframe o CSS responde à largura própria,
// então as quebras responsivas (md:), hero e botões ficam idênticos ao site. A seleção e as ações
// ficam numa camada por cima (no admin), posicionada sobre cada banner.
function PreviewFiel({
  banners,
  idioma,
  largura,
  vista,
  sel,
  onSelecionar,
  onSubir,
  onDescer,
  onApagar,
}: {
  banners: Banner[];
  idioma: Idioma;
  largura: number;
  vista: "desktop" | "mobile";
  sel: number | null;
  onSelecionar: (id: number) => void;
  onSubir: (i: number) => void;
  onDescer: (i: number) => void;
  onApagar: (b: Banner) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [doc, setDoc] = useState<Document | null>(null);
  const [escala, setEscala] = useState(1);
  const [altura, setAltura] = useState(600);
  const [boxes, setBoxes] = useState<Record<number, { top: number; height: number }>>({});

  // Escala conforme a largura disponível na coluna.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const medir = () => setEscala(Math.min(1, el.clientWidth / largura));
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [largura]);

  // Copia os estilos do app (Tailwind) para dentro do iframe; acompanha o HMR do Vite em dev.
  useEffect(() => {
    if (!doc) return;
    const copiar = () => {
      doc.head.querySelectorAll("[data-cms-estilo]").forEach((n) => n.remove());
      document.querySelectorAll('style, link[rel="stylesheet"]').forEach((n) => {
        const c = n.cloneNode(true) as HTMLElement;
        c.setAttribute("data-cms-estilo", "");
        doc.head.appendChild(c);
      });
    };
    copiar();
    doc.body.style.margin = "0";
    doc.body.style.background = "#fff";
    const mo = new MutationObserver(copiar);
    mo.observe(document.head, { childList: true });
    return () => mo.disconnect();
  }, [doc]);

  // Mede a altura do conteúdo e a posição de cada banner (para posicionar os overlays).
  useEffect(() => {
    if (!doc) return;
    const medir = () => {
      setAltura(doc.body.scrollHeight || 600);
      const novo: Record<number, { top: number; height: number }> = {};
      doc.body.querySelectorAll<HTMLElement>("[data-bid]").forEach((el) => {
        novo[Number(el.getAttribute("data-bid"))] = {
          top: el.offsetTop,
          height: el.offsetHeight,
        };
      });
      setBoxes(novo);
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(doc.body);
    return () => obs.disconnect();
  }, [doc, banners, idioma, largura]);

  const total = banners.length;

  return (
    <div ref={wrapRef} className="w-full">
      <div
        className={cn(
          "relative mx-auto overflow-hidden bg-white shadow-sm",
          vista === "mobile" ? "rounded-[2rem] ring-8 ring-zinc-900/90" : "rounded-xl",
        )}
        style={{ width: largura * escala, height: altura * escala }}
      >
        <iframe
          ref={iframeRef}
          title="Prévia do site"
          srcDoc="<!DOCTYPE html><html><head></head><body></body></html>"
          onLoad={() => setDoc(iframeRef.current?.contentDocument ?? null)}
          scrolling="no"
          style={{
            width: largura,
            height: altura,
            border: 0,
            transform: `scale(${escala})`,
            transformOrigin: "top left",
          }}
        />
        {doc
          ? createPortal(
              <div>
                {banners.map((b) => (
                  <div key={b.id} data-bid={b.id}>
                    <RenderFiel banner={b} idioma={idioma} />
                  </div>
                ))}
              </div>,
              doc.body,
            )
          : null}

        {/* Camada de interação: seleção + ações, por cima do iframe */}
        <div className="absolute inset-0">
          {banners.map((b, i) => {
            const box = boxes[b.id];
            if (!box) return null;
            const selecionado = sel === b.id;
            return (
              <div
                key={b.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelecionar(b.id)}
                aria-label={`Selecionar ${b.internal_title}`}
                className={cn(
                  "group absolute left-0 w-full cursor-pointer",
                  selecionado
                    ? "ring-2 ring-inset ring-primary"
                    : "ring-2 ring-inset ring-transparent hover:ring-primary/40",
                )}
                style={{ top: box.top * escala, height: box.height * escala }}
              >
                <div className="pointer-events-none absolute left-2 top-2 flex max-w-[70%] flex-wrap items-center gap-1">
                  <span className="truncate rounded bg-zinc-900/85 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {i + 1}. {b.internal_title}
                  </span>
                  <span className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-zinc-700 ring-1 ring-zinc-200">
                    {PAIS_ROTULO[b.pais]}
                  </span>
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-bold",
                      b.status === "published"
                        ? "bg-green-500 text-white"
                        : "bg-amber-400 text-amber-950",
                    )}
                  >
                    {b.status === "published" ? "no ar" : "rascunho"}
                  </span>
                </div>
                <div
                  className={cn(
                    "absolute right-2 top-2 flex gap-1 transition-opacity",
                    selecionado ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                  )}
                >
                  <CanvasBtn rotulo="Subir" onClick={() => onSubir(i)} disabled={i === 0}>
                    <ArrowUp className="h-4 w-4" />
                  </CanvasBtn>
                  <CanvasBtn rotulo="Descer" onClick={() => onDescer(i)} disabled={i === total - 1}>
                    <ArrowDown className="h-4 w-4" />
                  </CanvasBtn>
                  <CanvasBtn rotulo="Apagar" onClick={() => onApagar(b)} perigo>
                    <Trash2 className="h-4 w-4" />
                  </CanvasBtn>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] text-zinc-400">
        {vista === "mobile" ? "Simulando celular (390px)" : "Simulando desktop (1280px)"} · prévia
        fiel do site
      </p>
    </div>
  );
}

// ------------------------------------------------------------------ Painel de edição
function EditorPanel({
  banner,
  edit,
  setEdit,
  aoSalvar,
  aoApagar,
}: {
  banner: Banner;
  edit: EditState;
  setEdit: Dispatch<SetStateAction<EditState | null>>;
  aoSalvar: () => void;
  aoApagar: () => void;
}) {
  const template = banner.template;
  const [salvando, setSalvando] = useState(false);

  const inicial = useMemo(
    () => JSON.stringify({ t: banner.internal_title, p: banner.pais, d: banner.data }),
    [banner],
  );
  const mudou = JSON.stringify({ t: edit.titulo, p: edit.pais, d: edit.data }) !== inicial;

  const salvar = async (status: "draft" | "published") => {
    setSalvando(true);
    try {
      await updateBanner({
        data: {
          id: banner.id,
          internal_title: edit.titulo,
          pais: edit.pais,
          data: edit.data,
          status,
        },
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
    <div className="space-y-3">
      <Card className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-base font-extrabold text-zinc-900">{template.name}</h2>
            <p className="text-xs text-zinc-500">{template.config.description}</p>
          </div>
          {mudou && (
            <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              não salvo
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            className="flex-1 gap-1.5"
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
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => salvar("draft")}
            disabled={salvando}
          >
            <Save className="h-4 w-4" /> Rascunho
          </Button>
          <Button variant="ghost" size="sm" className="gap-1 text-red-600" onClick={aoApagar}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <label className="block">
          <span className="text-xs font-semibold text-zinc-700">Título interno (só no admin)</span>
          <Input
            value={edit.titulo}
            onChange={(e) => setEdit((o) => (o ? { ...o, titulo: e.target.value } : o))}
            className="mt-1"
          />
        </label>

        <div>
          <span className="flex items-center gap-1 text-xs font-semibold text-zinc-700">
            <Globe className="h-3.5 w-3.5" /> País
          </span>
          <div className="mt-1 flex gap-1.5">
            {PAIS_OPCOES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setEdit((o) => (o ? { ...o, pais: p } : o))}
                className={cn(
                  "flex-1 rounded-lg px-2 py-2 text-xs font-semibold ring-1 transition",
                  edit.pais === p
                    ? "bg-primary/10 text-primary ring-primary"
                    : "ring-zinc-200 hover:bg-zinc-50",
                )}
              >
                {PAIS_ROTULO[p]}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Campos do template, por grupo */}
      <Card className="space-y-5 p-4">
        {Object.entries(template.config.groups).map(([gk, g]) => (
          <div key={gk}>
            <p className="mb-2 border-b pb-1 text-sm font-bold text-zinc-800">{g.label}</p>
            {g.description && <p className="mb-2 text-xs text-zinc-500">{g.description}</p>}
            <div className="space-y-4">
              {g.fields.map((f) => (
                <CampoForm
                  key={f.key}
                  campo={paraCampoHome(f)}
                  valor={edit.data[f.key]}
                  valorPt={edit.data[`${f.key}_pt`]}
                  aoMudar={(k, v) =>
                    setEdit((o) => (o ? { ...o, data: { ...o.data, [k]: v } } : o))
                  }
                />
              ))}
            </div>
          </div>
        ))}

        <a href="/" target="_blank" rel="noreferrer" className="inline-block">
          <Button variant="outline" size="sm" className="gap-1.5">
            <ExternalLink className="h-4 w-4" /> Ver o site
          </Button>
        </a>
      </Card>
    </div>
  );
}
