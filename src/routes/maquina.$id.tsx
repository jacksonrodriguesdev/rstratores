import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  BadgeCheck,
  MapPin,
  MessageCircle,
  Store,
  Share2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Tractor,
  CalendarDays,
  Gauge,
  Zap,
  Globe,
  Navigation,
  Tag,
  Flag,
  Loader2,
  Calculator,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { useT } from "@/lib/idioma";
import {
  getAnuncioFn,
  registrarLeadFn,
  tipoLabel,
  reportarAnuncioFn,
  similaresFn,
  precioRefFn,
} from "@/lib/marketplace";
import { MaquinaCard } from "@/components/marketplace/MaquinaCard";
import { CompararBar } from "@/components/marketplace/CompararBar";
import { VistoReciente, registrarVisto } from "@/components/marketplace/VistoReciente";
import { SITE_URL } from "@/lib/site";
import { TIPOS_SEO, slugify } from "@/lib/seo-maquinas";

const urlFoto = (p: string | null) =>
  !p ? null : p.startsWith("http") || p.startsWith("/") ? p : `/uploads/${p}`;

// URL absoluta de uma foto (para Open Graph: WhatsApp/Facebook precisam de link completo).
const urlAbs = (p: string | null) => {
  const u = urlFoto(p);
  if (!u) return null;
  return u.startsWith("http") ? u : `${SITE_URL}${u}`;
};

// Extrai o id do vídeo do YouTube de várias formas de link.
const ytId = (url: string | null | undefined) => {
  if (!url) return null;
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  return m ? m[1] : null;
};

export const Route = createFileRoute("/maquina/$id")({
  loader: async ({ params }) => {
    const a = await getAnuncioFn({ data: { id: Number(params.id) } });
    if (!a || a.status !== "ACTIVO") throw notFound();
    const similares = await similaresFn({ data: { id: a.id, tipo: a.tipo } }).catch(() => []);
    const precioRef =
      a.preco != null && !a.precoConsultar
        ? await precioRefFn({
            data: { tipo: a.tipo, marca: a.marca, moeda: a.moeda, id: a.id },
          }).catch(() => null)
        : null;
    return { ...a, similares, precioRef };
  },
  head: ({ loaderData }) => {
    const a = loaderData;
    if (!a) return { meta: [{ title: "Máquina | AGRO PARTS Marketplace" }] };
    const precio =
      a.precoConsultar || a.preco == null
        ? "Consultar precio"
        : `${a.moeda === "USD" ? "US$" : "$U"} ${a.preco.toLocaleString("es-UY")}`;
    const lugar = [a.cidade, a.departamento].filter(Boolean).join(", ");
    const desc = [precio, a.ano, lugar, a.descricao?.slice(0, 100)].filter(Boolean).join(" · ");
    const img = urlAbs(a.fotos?.[0] ?? null);
    const url = `${SITE_URL}/maquina/${a.id}`;
    const titulo = `${a.titulo} — ${precio} | AGRO PARTS Marketplace`;
    return {
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:title", content: `${a.titulo} — ${precio}` },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        ...(img ? [{ property: "og:image", content: img }] : []),
        { property: "og:site_name", content: "AGRO PARTS Marketplace" },
        { name: "twitter:card", content: img ? "summary_large_image" : "summary" },
        { name: "twitter:title", content: `${a.titulo} — ${precio}` },
        { name: "twitter:description", content: desc },
        ...(img ? [{ name: "twitter:image", content: img }] : []),
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: Pagina,
});

function Pagina() {
  const a = Route.useLoaderData();
  const { idioma } = useT();
  const es = idioma !== "pt";

  useEffect(() => {
    registrarLeadFn({ data: { id: a.id, tipo: "view" } }).catch(() => {});
    registrarVisto(a.id);
  }, [a.id]);

  const emp = a.empresaFull;
  const cor = emp?.cor_tema || "#0b7a3b";
  const precoTxt =
    a.precoConsultar || a.preco == null
      ? es
        ? "Consultar precio"
        : "Consultar preço"
      : `${a.moeda === "USD" ? "US$" : "$U"} ${a.preco.toLocaleString("es-UY")}`;

  const waNum = (emp?.telefone_wa ?? "").replace(/\D/g, "");
  const waMsg = encodeURIComponent(
    es
      ? `¡Hola! Me interesa "${a.titulo}" (${precoTxt}) que vi en AGRO PARTS Marketplace.`
      : `Olá! Tenho interesse em "${a.titulo}" (${precoTxt}) que vi no AGRO PARTS Marketplace.`,
  );
  const waUrl = waNum ? `https://wa.me/${waNum}?text=${waMsg}` : null;
  const lugar = [a.cidade, a.departamento].filter(Boolean).join(", ");
  const empLugar = [emp?.ubicacion, emp?.departamento].filter(Boolean).join(", ");
  const webHref = emp?.web ? (emp.web.startsWith("http") ? emp.web : `https://${emp.web}`) : null;

  // Destaques rápidos (chips) com ícone
  const chips = [
    a.ano ? { icon: CalendarDays, txt: String(a.ano) } : null,
    a.horasKm
      ? {
          icon: Gauge,
          txt: `${a.horasKm.toLocaleString("es-UY")} ${a.unidadeUso === "km" ? "km" : "h"}`,
        }
      : null,
    a.potencia ? { icon: Zap, txt: a.potencia } : null,
    { icon: Tag, txt: a.condicao === "NUEVO" ? (es ? "Nuevo" : "Novo") : es ? "Usado" : "Usado" },
  ].filter(Boolean) as Array<{ icon: typeof Tag; txt: string }>;

  const ficha: Array<[string, string | number | null]> = [
    [es ? "Marca" : "Marca", a.marca],
    [es ? "Modelo" : "Modelo", a.modelo],
    [es ? "Año" : "Ano", a.ano],
    [a.unidadeUso === "km" ? "Km" : "Horas", a.horasKm ? a.horasKm.toLocaleString("es-UY") : null],
    [es ? "Potencia" : "Potência", a.potencia],
    [es ? "Estado" : "Estado", a.condicao === "NUEVO" ? (es ? "Nuevo" : "Novo") : "Usado"],
    [es ? "Tipo" : "Tipo", tipoLabel(a.tipo, es ? "es" : "pt")],
    [es ? "Ubicación" : "Local", lugar || null],
  ];

  const compartir = () => {
    if (typeof navigator !== "undefined" && navigator.share)
      navigator.share({ title: a.titulo, url: location.href });
    else navigator.clipboard?.writeText(location.href);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-5">
        {/* Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
          <Link to="/maquinas" className="hover:underline">
            Marketplace
          </Link>
          {(() => {
            const ts = TIPOS_SEO.find((t) => t.id === a.tipo);
            return ts ? (
              <>
                <ChevronRight className="h-3 w-3" />
                <Link to="/maquinas/$tipo" params={{ tipo: ts.slug }} className="hover:underline">
                  {tipoLabel(a.tipo, es ? "es" : "pt")}
                </Link>
                {a.departamento && (
                  <>
                    <ChevronRight className="h-3 w-3" />
                    <Link
                      to="/maquinas/$tipo/$ciudad"
                      params={{ tipo: ts.slug, ciudad: slugify(a.departamento) }}
                      className="hover:underline"
                    >
                      {a.departamento}
                    </Link>
                  </>
                )}
              </>
            ) : null;
          })()}
          <ChevronRight className="h-3 w-3" />
          <span className="max-w-[45%] truncate text-slate-700">{a.titulo}</span>
        </nav>

        <div className="mt-3 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          {/* Coluna principal */}
          <div className="space-y-4">
            <Galeria fotos={a.fotos} titulo={a.titulo} destaque={a.destaque} es={es} />

            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <h1 className="text-2xl font-extrabold text-slate-900">{a.titulo}</h1>
              <p className="mt-1 text-3xl font-black text-emerald-700">{precoTxt}</p>
              {a.precioRef &&
                a.preco != null &&
                (() => {
                  const ref = a.precioRef;
                  const sym = a.moeda === "USD" ? "US$" : "$U";
                  const bueno = a.preco <= ref.mediana * 0.97;
                  const alto = a.preco >= ref.mediana * 1.15;
                  return (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      {bueno && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          {es ? "✓ Buen precio" : "✓ Bom preço"}
                        </span>
                      )}
                      {alto && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                          {es ? "Por encima del promedio" : "Acima da média"}
                        </span>
                      )}
                      <span className="text-xs text-slate-500">
                        {es ? "Promedio de" : "Média de"} {ref.n} {es ? "similares" : "similares"}:{" "}
                        {sym} {ref.promedio.toLocaleString("es-UY")}
                      </span>
                    </div>
                  );
                })()}
              {lugar && (
                <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                  <MapPin className="h-4 w-4" /> {lugar}
                </p>
              )}
              {/* chips */}
              <div className="mt-3 flex flex-wrap gap-2">
                {chips.map((c, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700"
                  >
                    <c.icon className="h-4 w-4 text-emerald-600" /> {c.txt}
                  </span>
                ))}
              </div>
            </div>

            {a.preco != null && !a.precoConsultar && (
              <Financiacion precio={a.preco} moeda={a.moeda} es={es} />
            )}

            {/* Ficha técnica */}
            <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
              <h2 className="border-b bg-slate-50 px-5 py-3 text-sm font-bold uppercase tracking-wide text-slate-600">
                {es ? "Ficha técnica" : "Ficha técnica"}
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2">
                {ficha
                  .filter(([, v]) => v != null && v !== "")
                  .map(([k, v]) => (
                    <div
                      key={k}
                      className="flex justify-between gap-3 border-b px-5 py-2.5 text-sm"
                    >
                      <dt className="text-slate-500">{k}</dt>
                      <dd className="font-semibold text-slate-800">{v}</dd>
                    </div>
                  ))}
              </dl>
            </div>

            {a.descricao && (
              <div className="rounded-2xl border bg-white p-5 shadow-sm">
                <h2 className="mb-2 font-bold text-slate-800">
                  {es ? "Descripción" : "Descrição"}
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {a.descricao}
                </p>
              </div>
            )}

            {ytId(a.videoUrl) && (
              <div className="rounded-2xl border bg-white p-3 shadow-sm">
                <h2 className="mb-2 px-2 pt-1 font-bold text-slate-800">
                  {es ? "Video" : "Vídeo"}
                </h2>
                <div className="aspect-video overflow-hidden rounded-xl bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${ytId(a.videoUrl)}`}
                    title={es ? "Video de la máquina" : "Vídeo da máquina"}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}
          </div>

          {/* Coluna vendedor (sticky no desktop) */}
          <aside className="space-y-3 lg:sticky lg:top-4 lg:self-start">
            <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
              {/* mini capa do anunciante */}
              <div
                className="relative h-20"
                style={{
                  background: emp?.capa_url
                    ? undefined
                    : `linear-gradient(120deg, ${cor}, #082f49)`,
                }}
              >
                {emp?.capa_url && (
                  <img src={urlFoto(emp.capa_url)!} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="relative z-10 px-4 pb-4">
                <div className="-mt-9 flex items-end gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-4 border-white bg-emerald-100 text-emerald-700 shadow">
                    {emp?.logo_url ? (
                      <img
                        src={urlFoto(emp.logo_url)!}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Store className="h-7 w-7" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1 text-lg font-bold text-slate-900">
                  {emp?.nome}
                  {emp?.verificada && <BadgeCheck className="h-5 w-5 text-sky-500" />}
                </div>
                {emp && <div className="text-xs text-slate-500">@{emp.handle}</div>}
                {empLugar && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" /> {empLugar}
                  </p>
                )}
                {emp?.bio && <p className="mt-2 line-clamp-3 text-xs text-slate-600">{emp.bio}</p>}

                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() =>
                      registrarLeadFn({ data: { id: a.id, tipo: "whatsapp" } }).catch(() => {})
                    }
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white transition hover:brightness-95"
                  >
                    <MessageCircle className="h-5 w-5" />{" "}
                    {es ? "Contactar por WhatsApp" : "Contato por WhatsApp"}
                  </a>
                )}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {emp && (
                    <Link
                      to="/m/$handle"
                      params={{ handle: emp.handle }}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-600 px-3 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-50"
                    >
                      <Store className="h-4 w-4" /> {es ? "Ver tienda" : "Ver loja"}
                    </Link>
                  )}
                  <button
                    onClick={compartir}
                    className="flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <Share2 className="h-4 w-4" /> {es ? "Compartir" : "Compartilhar"}
                  </button>
                </div>
                {(webHref || emp?.maps_url) && (
                  <div className="mt-2 flex flex-wrap gap-3 border-t pt-3 text-xs">
                    {webHref && (
                      <a
                        href={webHref}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="flex items-center gap-1 text-emerald-700 hover:underline"
                      >
                        <Globe className="h-3.5 w-3.5" /> Web
                      </a>
                    )}
                    {emp?.maps_url && (
                      <a
                        href={emp.maps_url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="flex items-center gap-1 text-emerald-700 hover:underline"
                      >
                        <Navigation className="h-3.5 w-3.5" /> {es ? "Cómo llegar" : "Como chegar"}
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
              <p className="flex items-center gap-1 font-bold">
                <ShieldCheck className="h-4 w-4" /> {es ? "Comprá seguro" : "Compre com segurança"}
              </p>
              <p className="mt-1 leading-relaxed">
                {es
                  ? "Revisá la máquina antes de pagar. Nunca transfieras dinero sin ver el equipo. AGRO PARTS solo conecta comprador y vendedor."
                  : "Verifique a máquina antes de pagar. Nunca transfira dinheiro sem ver o equipamento. A AGRO PARTS apenas conecta comprador e vendedor."}
              </p>
            </div>

            <Reportar id={a.id} es={es} />
          </aside>
        </div>

        {a.similares.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-lg font-bold text-slate-800">
              {es ? "Máquinas similares" : "Máquinas similares"}
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {a.similares.map((s) => (
                <MaquinaCard key={s.id} a={s} es={es} />
              ))}
            </div>
          </section>
        )}

        <VistoReciente es={es} exceptoId={a.id} />
      </main>
      <CompararBar es={es} />
    </div>
  );
}

// Galeria com seta/arrasto/contador + miniaturas.
function Galeria({
  fotos,
  titulo,
  destaque,
  es,
}: {
  fotos: string[];
  titulo: string;
  destaque: boolean;
  es: boolean;
}) {
  const [i, setI] = useState(0);
  const toqueX = useRef<number | null>(null);
  const n = fotos.length;
  const ir = (d: number) => setI((v) => (n ? (v + d + n) % n : 0));

  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <div
        className="relative aspect-[4/3] select-none bg-slate-100"
        onTouchStart={(e) => (toqueX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (toqueX.current == null || n < 2) return;
          const dx = e.changedTouches[0].clientX - toqueX.current;
          if (Math.abs(dx) > 40) ir(dx < 0 ? 1 : -1);
          toqueX.current = null;
        }}
      >
        {n > 0 ? (
          <img src={urlFoto(fotos[i])!} alt={titulo} className="h-full w-full object-contain" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            <Tractor className="h-16 w-16" />
          </div>
        )}
        {destaque && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-amber-900 shadow">
            {es ? "DESTACADO" : "DESTAQUE"}
          </span>
        )}
        {n > 1 && (
          <>
            <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2 py-0.5 text-xs font-semibold text-white">
              {i + 1}/{n}
            </span>
            <button
              aria-label="anterior"
              onClick={() => ir(-1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-700 shadow hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              aria-label="siguiente"
              onClick={() => ir(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-700 shadow hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="flex gap-2 overflow-x-auto p-2">
          {fotos.map((f, k) => (
            <button
              key={k}
              onClick={() => setI(k)}
              className={`h-16 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition ${
                k === i ? "border-emerald-600" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img src={urlFoto(f)!} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Calculadora de financiación (estimativa, client-side).
function Financiacion({ precio, moeda, es }: { precio: number; moeda: string; es: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const [entrada, setEntrada] = useState(20);
  const [plazo, setPlazo] = useState(36);
  const [interes, setInteres] = useState(15);
  const sym = moeda === "USD" ? "US$" : "$U";
  const financiado = Math.max(0, precio * (1 - entrada / 100));
  const r = interes / 12 / 100;
  const cuota =
    r > 0 ? (financiado * r) / (1 - Math.pow(1 + r, -plazo)) : financiado / Math.max(1, plazo);
  const fmt = (n: number) => `${sym} ${Math.round(n).toLocaleString("es-UY")}`;

  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <button
        onClick={() => setAbierto((v) => !v)}
        className="flex w-full items-center justify-between px-5 py-3 text-left"
      >
        <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-600">
          <Calculator className="h-4 w-4 text-emerald-600" />
          {es ? "Simular financiación" : "Simular financiamento"}
        </span>
        <ChevronRight
          className={`h-4 w-4 text-slate-400 transition ${abierto ? "rotate-90" : ""}`}
        />
      </button>
      {abierto && (
        <div className="border-t px-5 py-4">
          <div className="grid grid-cols-3 gap-3">
            <Campo label={es ? "Entrega (%)" : "Entrada (%)"} v={entrada} set={setEntrada} />
            <Campo label={es ? "Plazo (meses)" : "Prazo (meses)"} v={plazo} set={setPlazo} />
            <Campo
              label={es ? "Interés anual (%)" : "Juros ano (%)"}
              v={interes}
              set={setInteres}
            />
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3">
            <span className="text-sm font-semibold text-emerald-800">
              {es ? "Cuota mensual estimada" : "Parcela mensal estimada"}
            </span>
            <span className="text-xl font-black text-emerald-700">{fmt(cuota)}</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            {es
              ? `Financiás ${fmt(financiado)} en ${plazo} cuotas. Cálculo estimado, no es una oferta de crédito.`
              : `Financia ${fmt(financiado)} em ${plazo} parcelas. Cálculo estimado, não é oferta de crédito.`}
          </p>
        </div>
      )}
    </div>
  );
}

function Campo({ label, v, set }: { label: string; v: number; set: (n: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <input
        type="number"
        value={v}
        min={0}
        onChange={(e) => set(Math.max(0, Number(e.target.value)))}
        className="w-full rounded-lg border px-2 py-2 text-sm"
      />
    </label>
  );
}

// Reportar anúncio: motivo + texto opcional.
function Reportar({ id, es }: { id: number; es: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState("fraude");
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(false);

  const motivos: Array<[string, string]> = [
    ["fraude", es ? "Posible fraude / estafa" : "Possível fraude / golpe"],
    ["vendido", es ? "Ya está vendida" : "Já foi vendida"],
    ["spam", es ? "Spam o duplicado" : "Spam ou duplicado"],
    ["ofensivo", es ? "Contenido ofensivo" : "Conteúdo ofensivo"],
    ["otro", es ? "Otro" : "Outro"],
  ];

  const enviar = async () => {
    setEnviando(true);
    try {
      await reportarAnuncioFn({ data: { anuncioId: id, motivo, texto: texto || undefined } });
      setListo(true);
    } finally {
      setEnviando(false);
    }
  };

  if (listo)
    return (
      <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center text-xs text-emerald-700">
        {es ? "¡Gracias! Revisaremos este anuncio." : "Obrigado! Vamos revisar este anúncio."}
      </p>
    );

  if (!abierto)
    return (
      <button
        onClick={() => setAbierto(true)}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-50"
      >
        <Flag className="h-3.5 w-3.5" /> {es ? "Reportar anuncio" : "Reportar anúncio"}
      </button>
    );

  return (
    <div className="space-y-2 rounded-xl border bg-white p-3">
      <p className="text-sm font-bold text-slate-700">
        {es ? "Reportar anuncio" : "Reportar anúncio"}
      </p>
      <select
        value={motivo}
        onChange={(e) => setMotivo(e.target.value)}
        className="w-full rounded-lg border px-2 py-2 text-sm"
      >
        {motivos.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        maxLength={500}
        placeholder={es ? "Contanos qué pasa (opcional)" : "Conte o que houve (opcional)"}
        className="min-h-[60px] w-full rounded-lg border px-2 py-2 text-sm"
      />
      <div className="flex gap-2">
        <button
          onClick={() => setAbierto(false)}
          className="flex-1 rounded-lg border py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          {es ? "Cancelar" : "Cancelar"}
        </button>
        <button
          onClick={enviar}
          disabled={enviando}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-600 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className="h-4 w-4" />}
          {es ? "Enviar" : "Enviar"}
        </button>
      </div>
    </div>
  );
}
