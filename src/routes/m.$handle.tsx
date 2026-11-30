import { useState } from "react";
import { createFileRoute, notFound, useNavigate, Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  MessageCircle,
  Globe,
  Navigation,
  Share2,
  Tractor,
  UserPlus,
  Check,
  MapPin,
  CalendarDays,
  Pencil,
  Store,
  Users,
  Bell,
  BellOff,
  Star,
} from "lucide-react";
import { MaquinaCard } from "@/components/marketplace/MaquinaCard";
import { SiteHeader } from "@/components/SiteHeader";
import { useT } from "@/lib/idioma";
import {
  getEmpresaFn,
  seguirFn,
  notificarFn,
  avaliarEmpresaFn,
  responderAvaliacaoFn,
} from "@/lib/marketplace";
import { ativarAvisos } from "@/lib/app-pwa";
import { SITE_URL } from "@/lib/site";

const urlFoto = (p: string | null) =>
  !p ? null : p.startsWith("http") || p.startsWith("/") ? p : `/uploads/${p}`;

const urlAbs = (p: string | null) => {
  const u = urlFoto(p);
  return !u ? null : u.startsWith("http") ? u : `${SITE_URL}${u}`;
};

export const Route = createFileRoute("/m/$handle")({
  loader: async ({ params }) => {
    const e = await getEmpresaFn({ data: { handle: params.handle } });
    if (!e) throw notFound();
    return e;
  },
  head: ({ loaderData }) => {
    const e = loaderData;
    if (!e) return { meta: [{ title: "Tienda | AGRO PARTS Marketplace" }] };
    const titulo = `${e.nome} (@${e.handle}) | AGRO PARTS Marketplace`;
    const desc =
      e.bio?.slice(0, 160) ||
      `${e.totalMaquinas} máquinas en venta en AGRO PARTS Marketplace${e.departamento ? ` · ${e.departamento}` : ""}.`;
    const img = urlAbs(e.capaUrl) || urlAbs(e.logoUrl);
    const url = `${SITE_URL}/m/${e.handle}`;
    return {
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:type", content: "profile" },
        { property: "og:title", content: `${e.nome} (@${e.handle})` },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        ...(img ? [{ property: "og:image", content: img }] : []),
        { property: "og:site_name", content: "AGRO PARTS Marketplace" },
        { name: "twitter:card", content: img ? "summary_large_image" : "summary" },
        { name: "twitter:title", content: `${e.nome} (@${e.handle})` },
        { name: "twitter:description", content: desc },
        ...(img ? [{ name: "twitter:image", content: img }] : []),
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: Pagina,
});

function Pagina() {
  const e = Route.useLoaderData();
  const { idioma } = useT();
  const es = idioma !== "pt";
  const cor = e.corTema || "#0b7a3b";
  const navigate = useNavigate();
  const [seguindo, setSeguindo] = useState(!!e.seguindo);
  const [notificar, setNotificar] = useState(e.notificar !== false);
  const [nSeguidores, setNSeguidores] = useState(e.seguidores);
  const [cargando, setCargando] = useState(false);
  const [cargandoSino, setCargandoSino] = useState(false);
  const [miEstrela, setMiEstrela] = useState(e.minhaEstrela || 0);
  const [hoverEstrela, setHoverEstrela] = useState(0);
  const [avalMsg, setAvalMsg] = useState("");

  const calificar = async (n: number) => {
    if (e.propia) return;
    try {
      const r = await avaliarEmpresaFn({ data: { empresaId: e.id, estrelas: n } });
      if ("needLogin" in r && r.needLogin) {
        navigate({ to: "/login", search: { redirect: `/m/${e.handle}` } as any });
        return;
      }
      if ("erro" in r && r.erro) {
        setAvalMsg(r.erro);
        return;
      }
      setMiEstrela(n);
      setAvalMsg(es ? "¡Gracias por tu calificación!" : "Obrigado pela avaliação!");
    } catch {
      /* ignora */
    }
  };

  const onSeguir = async () => {
    if (cargando || e.propia) return;
    setCargando(true);
    try {
      const r = await seguirFn({ data: { empresaId: e.id } });
      if (r.needLogin) {
        navigate({ to: "/login", search: { redirect: `/m/${e.handle}` } as any });
        return;
      }
      if ("propia" in r && r.propia) return;
      setSeguindo(r.seguindo);
      if ("notificar" in r) setNotificar(r.notificar);
      setNSeguidores(r.seguidores);
    } catch {
      /* ignora */
    } finally {
      setCargando(false);
    }
  };

  // Sininho: liga/desliga o aviso quando a loja publica. Ao ligar, pede permissão de push.
  const onSino = async () => {
    if (cargandoSino) return;
    const novo = !notificar;
    setCargandoSino(true);
    try {
      if (novo) await ativarAvisos(idioma === "pt" ? "pt" : "es").catch(() => {});
      const r = await notificarFn({ data: { empresaId: e.id, on: novo } });
      if ("needLogin" in r && r.needLogin) {
        navigate({ to: "/login", search: { redirect: `/m/${e.handle}` } as any });
        return;
      }
      setNotificar(novo);
    } catch {
      /* ignora */
    } finally {
      setCargandoSino(false);
    }
  };

  const waNum = (e.telefoneWa ?? "").replace(/\D/g, "");
  const waUrl = waNum
    ? `https://wa.me/${waNum}?text=${encodeURIComponent(
        es
          ? "¡Hola! Vi tu tienda en AGRO PARTS Marketplace."
          : "Olá! Vi sua loja no AGRO PARTS Marketplace.",
      )}`
    : null;
  const desde = new Date(e.desde).getFullYear();
  const lugar = [e.ubicacion, e.departamento].filter(Boolean).join(", ");
  const webHref = e.web ? (e.web.startsWith("http") ? e.web : `https://${e.web}`) : null;

  const compartir = () => {
    if (typeof navigator !== "undefined" && navigator.share)
      navigator.share({ title: e.nome, url: location.href });
    else navigator.clipboard?.writeText(location.href);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <SiteHeader />

      {/* Cabeçalho estilo rede social */}
      <div className="bg-white shadow-sm">
        <div className="mx-auto max-w-5xl">
          {/* Capa */}
          <div
            className="relative h-40 w-full overflow-hidden sm:h-56 md:h-72 md:rounded-b-2xl"
            style={{
              background: e.capaUrl ? undefined : `linear-gradient(120deg, ${cor}, #082f49)`,
            }}
          >
            {e.capaUrl && (
              <img src={urlFoto(e.capaUrl)!} alt="" className="h-full w-full object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
          </div>

          {/* Linha avatar + ações */}
          <div className="relative z-10 px-4 md:px-6">
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-end sm:gap-5">
              <div className="-mt-14 h-28 w-28 shrink-0 overflow-hidden rounded-full border-4 border-white bg-emerald-100 text-emerald-700 shadow-lg md:-mt-16 md:h-36 md:w-36">
                {e.logoUrl ? (
                  <img src={urlFoto(e.logoUrl)!} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Store className="h-12 w-12" />
                  </div>
                )}
              </div>

              <div className="flex-1 pb-1 text-center sm:pb-2 sm:text-left">
                <h1 className="flex items-center justify-center gap-1.5 text-2xl font-extrabold text-slate-900 sm:justify-start">
                  {e.nome}
                  {e.verificada && <BadgeCheck className="h-6 w-6 text-sky-500" />}
                </h1>
                <p className="text-sm text-slate-500">@{e.handle}</p>
                <p className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-xs text-slate-500 sm:justify-start">
                  <span>
                    <b className="text-slate-800">{e.totalMaquinas}</b>{" "}
                    {es ? "máquinas" : "máquinas"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    <b className="text-slate-800">{nSeguidores}</b>{" "}
                    {es ? "seguidores" : "seguidores"}
                  </span>
                  {e.avaliacaoTotal > 0 && (
                    <span className="flex items-center gap-0.5">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <b className="text-slate-800">{e.avaliacaoMedia}</b> ({e.avaliacaoTotal})
                    </span>
                  )}
                  {lugar && (
                    <span className="flex items-center gap-0.5">
                      <MapPin className="h-3.5 w-3.5" /> {lugar}
                    </span>
                  )}
                </p>
              </div>

              {/* Ações */}
              <div className="flex flex-wrap items-center justify-center gap-2 pb-2">
                {e.propia ? (
                  <Link
                    to="/panel/perfil"
                    className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-200"
                  >
                    <Pencil className="h-4 w-4" /> {es ? "Editar vidriera" : "Editar vitrine"}
                  </Link>
                ) : (
                  <button
                    onClick={onSeguir}
                    disabled={cargando}
                    title={es ? "Recibí novedades de esta tienda" : "Receba novidades desta loja"}
                    className={`flex items-center gap-1.5 rounded-lg px-5 py-2 text-sm font-bold shadow-sm transition disabled:opacity-60 ${
                      seguindo
                        ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        : "bg-emerald-600 text-white hover:bg-emerald-700"
                    }`}
                  >
                    {seguindo ? (
                      <>
                        <Check className="h-4 w-4" /> {es ? "Siguiendo" : "Seguindo"}
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" /> {es ? "Seguir" : "Seguir"}
                      </>
                    )}
                  </button>
                )}
                {!e.propia && seguindo && (
                  <button
                    onClick={onSino}
                    disabled={cargandoSino}
                    title={
                      notificar
                        ? es
                          ? "Avisos activados: te notificamos cuando publique"
                          : "Avisos ligados: avisamos quando publicar"
                        : es
                          ? "Activar avisos de nuevas máquinas"
                          : "Ativar avisos de novas máquinas"
                    }
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold transition disabled:opacity-60 ${
                      notificar
                        ? "bg-amber-400 text-amber-950 hover:bg-amber-300"
                        : "border bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {notificar ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                    <span className="hidden sm:inline">
                      {notificar ? (es ? "Avisos" : "Avisos") : es ? "Avisar" : "Avisar"}
                    </span>
                  </button>
                )}
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center gap-1.5 rounded-lg bg-[#25D366] px-4 py-2 text-sm font-bold text-white hover:brightness-95"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </a>
                )}
                <button
                  onClick={compartir}
                  className="flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Share2 className="h-4 w-4" /> {es ? "Compartir" : "Compartilhar"}
                </button>
              </div>
            </div>
            <div className="h-4" />
          </div>
        </div>
      </div>

      {/* Corpo: coluna de info + grade de máquinas */}
      <main className="mx-auto max-w-5xl gap-5 px-4 py-5 md:grid md:grid-cols-[300px_1fr] md:px-6">
        {/* Intro */}
        <aside className="mb-5 space-y-4 md:mb-0">
          <div className="rounded-2xl border bg-white p-4 shadow-sm">
            <h2 className="mb-2 text-base font-bold text-slate-800">
              {es ? "Información" : "Informações"}
            </h2>
            {e.bio && <p className="mb-3 text-sm text-slate-700">{e.bio}</p>}
            <ul className="space-y-2 text-sm text-slate-600">
              {lugar && (
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-400" /> {lugar}
                </li>
              )}
              {webHref && (
                <li className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-slate-400" />
                  <a
                    href={webHref}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="truncate text-emerald-700 hover:underline"
                  >
                    {e.web}
                  </a>
                </li>
              )}
              {e.mapsUrl && (
                <li className="flex items-center gap-2">
                  <Navigation className="h-4 w-4 text-slate-400" />
                  <a
                    href={e.mapsUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-emerald-700 hover:underline"
                  >
                    {es ? "Cómo llegar" : "Como chegar"}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-slate-400" />
                {es ? `En AGRO PARTS desde ${desde}` : `No AGRO PARTS desde ${desde}`}
              </li>
            </ul>
          </div>

          {/* Mini stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border bg-white p-4 text-center shadow-sm">
              <div className="text-2xl font-extrabold text-emerald-700">{e.totalMaquinas}</div>
              <div className="text-xs text-slate-500">{es ? "máquinas" : "máquinas"}</div>
            </div>
            <div className="rounded-2xl border bg-white p-4 text-center shadow-sm">
              <div className="text-2xl font-extrabold text-emerald-700">{nSeguidores}</div>
              <div className="text-xs text-slate-500">{es ? "seguidores" : "seguidores"}</div>
            </div>
          </div>

          {/* Calificar a loja */}
          {!e.propia && (
            <div className="rounded-2xl border bg-white p-4 shadow-sm">
              <h2 className="mb-1 text-sm font-bold text-slate-800">
                {es ? "Calificá esta tienda" : "Avalie esta loja"}
              </h2>
              <div className="flex gap-1" onMouseLeave={() => setHoverEstrela(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onMouseEnter={() => setHoverEstrela(n)}
                    onClick={() => calificar(n)}
                    aria-label={`${n}`}
                  >
                    <Star
                      className={`h-7 w-7 transition ${
                        n <= (hoverEstrela || miEstrela)
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {avalMsg && <p className="mt-1 text-xs font-semibold text-emerald-700">{avalMsg}</p>}
            </div>
          )}

          {/* Comentários */}
          {e.avaliacoes.length > 0 && (
            <div className="rounded-2xl border bg-white p-4 shadow-sm">
              <h2 className="mb-2 text-sm font-bold text-slate-800">
                {es ? "Opiniones" : "Avaliações"}
              </h2>
              <ul className="space-y-3">
                {e.avaliacoes.map((av) => (
                  <ReviewItem key={av.id} av={av} propia={e.propia} es={es} />
                ))}
              </ul>
            </div>
          )}
        </aside>

        {/* Máquinas */}
        <section>
          <h2 className="mb-3 text-lg font-bold text-slate-800">
            {es ? "Máquinas en venta" : "Máquinas à venda"} ({e.totalMaquinas})
          </h2>
          {e.anuncios.length === 0 ? (
            <div className="rounded-2xl border bg-white p-10 text-center text-slate-500 shadow-sm">
              <Tractor className="mx-auto mb-2 h-10 w-10 text-slate-300" />
              {es ? "Todavía no hay máquinas publicadas." : "Ainda não há máquinas publicadas."}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {e.anuncios.map((a) => (
                <MaquinaCard key={a.id} a={a} es={es} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

// Uma avaliação: estrelas + comentário + resposta da loja (dono pode responder).
function ReviewItem({
  av,
  propia,
  es,
}: {
  av: { id: number; estrelas: number; comentario: string | null; resposta: string | null };
  propia: boolean;
  es: boolean;
}) {
  const [resposta, setResposta] = useState(av.resposta || "");
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState("");
  const responder = async () => {
    if (!texto.trim()) return;
    const r = await responderAvaliacaoFn({ data: { id: av.id, texto } });
    if (!("needLogin" in r) || !r.needLogin) {
      setResposta(texto);
      setEditando(false);
    }
  };
  return (
    <li className="border-b pb-2 last:border-0 last:pb-0">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={`h-3.5 w-3.5 ${
              n <= av.estrelas ? "fill-amber-400 text-amber-400" : "text-slate-200"
            }`}
          />
        ))}
      </div>
      {av.comentario && <p className="mt-1 text-xs text-slate-600">{av.comentario}</p>}
      {resposta && (
        <div className="mt-1.5 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
          <b className="text-slate-700">{es ? "Respuesta de la tienda" : "Resposta da loja"}:</b>{" "}
          {resposta}
        </div>
      )}
      {propia && !resposta && !editando && (
        <button
          onClick={() => setEditando(true)}
          className="mt-1 text-xs font-semibold text-emerald-700 hover:underline"
        >
          {es ? "Responder" : "Responder"}
        </button>
      )}
      {propia && editando && (
        <div className="mt-1.5 flex gap-1">
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={500}
            placeholder={es ? "Tu respuesta…" : "Sua resposta…"}
            className="flex-1 rounded-lg border px-2 py-1 text-xs"
          />
          <button
            onClick={responder}
            className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white"
          >
            {es ? "Enviar" : "Enviar"}
          </button>
        </div>
      )}
    </li>
  );
}
