import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Check,
  X,
  PauseCircle,
  Star,
  StarOff,
  Trash2,
  Eye,
  Search,
  Store,
  ShieldCheck,
  ShieldOff,
  ExternalLink,
  Users,
  Tractor,
  Megaphone,
  Loader2,
} from "lucide-react";
import {
  admStatsMktFn,
  admListarAnunciosFn,
  admListarEmpresasFn,
  admModerarAnuncioFn,
  admModerarEmpresaFn,
  admDenunciasFn,
  admResolverDenunciaFn,
  admVerificacionesFn,
  admResolverVerificacionFn,
  admBloquearFn,
  admCrescimentoFn,
  tipoLabel,
} from "@/lib/marketplace";
import { Flag, ShieldAlert, TrendingUp } from "lucide-react";

const urlFoto = (p: string | null) =>
  !p ? null : p.startsWith("http") || p.startsWith("/") ? p : `/uploads/${p}`;

type Aba = "resumo" | "crecimiento" | "anuncios" | "lojas" | "denuncias" | "verificaciones";

export const Route = createFileRoute("/admin/marketplace")({
  validateSearch: (s: Record<string, unknown>): { aba?: Aba } => ({
    aba: (["resumo", "crecimiento", "anuncios", "lojas", "denuncias", "verificaciones"].includes(
      String(s.aba),
    )
      ? s.aba
      : undefined) as Aba,
  }),
  loader: async () => {
    const [stats, anuncios, empresas, denuncias, verificaciones] = await Promise.all([
      admStatsMktFn(),
      admListarAnunciosFn({ data: {} }),
      admListarEmpresasFn({ data: {} }),
      admDenunciasFn({ data: { status: "PENDIENTE" } }),
      admVerificacionesFn({ data: { status: "PENDIENTE" } }),
    ]);
    return { stats, anuncios, empresas, denuncias, verificaciones };
  },
  head: () => ({ meta: [{ title: "Marketplace — moderação | Admin" }] }),
  component: Pagina,
});

const BADGE: Record<string, string> = {
  ACTIVO: "bg-emerald-100 text-emerald-700",
  PAUSADO: "bg-amber-100 text-amber-700",
  VENDIDO: "bg-slate-200 text-slate-600",
  RECHAZADO: "bg-red-100 text-red-700",
  PENDIENTE: "bg-sky-100 text-sky-700",
};

function Pagina() {
  const dados = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const aba: Aba = search.aba ?? "resumo";

  const irAba = (a: Aba) => navigate({ search: { aba: a } as never });

  return (
    <div>
      <div className="mb-5">
        <h1 className="flex items-center gap-2 text-2xl font-black text-foreground">
          <Store className="h-6 w-6 text-primary" /> Marketplace
        </h1>
        <p className="text-sm text-muted-foreground">
          Moderação de anúncios e lojas de máquinas (agropartsuy.com/marketplace).
        </p>
      </div>

      <div className="mb-5 flex gap-1 border-b">
        {(
          [
            ["resumo", "Resumo"],
            ["crecimiento", "Crecimiento"],
            ["anuncios", "Anúncios"],
            ["lojas", "Lojas"],
            [
              "denuncias",
              `Denúncias${dados.denuncias.length ? ` (${dados.denuncias.length})` : ""}`,
            ],
            [
              "verificaciones",
              `Verificaciones${dados.verificaciones.length ? ` (${dados.verificaciones.length})` : ""}`,
            ],
          ] as Array<[Aba, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => irAba(id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold transition ${
              aba === id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {aba === "resumo" && <Resumo stats={dados.stats} />}
      {aba === "crecimiento" && <Crecimiento />}
      {aba === "anuncios" && <Anuncios inicial={dados.anuncios} />}
      {aba === "lojas" && <Lojas inicial={dados.empresas} />}
      {aba === "denuncias" && <Denuncias inicial={dados.denuncias} />}
      {aba === "verificaciones" && <Verificaciones inicial={dados.verificaciones} />}
    </div>
  );
}

// ===================== RESUMO =====================
function Resumo({ stats }: { stats: any }) {
  const s = stats.status ?? {};
  const cards: Array<[string, number, string]> = [
    ["Lojas", stats.empresas, "text-slate-700"],
    ["Verificadas", stats.verificadas, "text-sky-600"],
    ["Suspensas", stats.suspensas, "text-red-600"],
    ["Anúncios ativos", s.ACTIVO ?? 0, "text-emerald-600"],
    ["Pausados", s.PAUSADO ?? 0, "text-amber-600"],
    ["Rejeitados", s.RECHAZADO ?? 0, "text-red-600"],
    ["Vendidos", s.VENDIDO ?? 0, "text-slate-500"],
    ["Cliques WhatsApp", stats.leads?.whatsapp ?? 0, "text-emerald-700"],
    ["Visitas (anúncios)", stats.leads?.view ?? 0, "text-slate-700"],
    ["Seguidores", stats.seguidores, "text-slate-700"],
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map(([label, n, cor]) => (
        <div key={label} className="rounded-xl border bg-card p-4">
          <div className={`text-2xl font-black ${cor}`}>{(n ?? 0).toLocaleString("es-UY")}</div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </div>
      ))}
    </div>
  );
}

// ===================== ANÚNCIOS =====================
function Anuncios({ inicial }: { inicial: any[] }) {
  const [itens, setItens] = useState(inicial);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [cargando, setCargando] = useState(false);
  const [ocupado, setOcupado] = useState<number | null>(null);

  const recarregar = async (st = status, busca = q) => {
    setCargando(true);
    try {
      const r = await admListarAnunciosFn({ data: { status: st || null, q: busca || null } });
      setItens(r);
    } finally {
      setCargando(false);
    }
  };

  const acao = async (id: number, acao: string, motivo?: string) => {
    setOcupado(id);
    try {
      await admModerarAnuncioFn({ data: { id, acao, motivo } });
      await recarregar();
    } finally {
      setOcupado(null);
    }
  };

  const rechazar = (id: number) => {
    const motivo = window.prompt(
      "Motivo del rechazo (lo verá el vendedor):",
      "La foto no corresponde a la máquina.",
    );
    if (motivo === null) return;
    void acao(id, "rechazar", motivo);
  };
  const borrar = (id: number) => {
    if (confirm("¿Borrar este anuncio definitivamente? No se puede deshacer."))
      void acao(id, "borrar");
  };

  const chips: Array<[string, string]> = [
    ["", "Todos"],
    ["ACTIVO", "Activos"],
    ["PAUSADO", "Pausados"],
    ["RECHAZADO", "Rechazados"],
    ["VENDIDO", "Vendidos"],
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {chips.map(([v, label]) => (
          <button
            key={v}
            onClick={() => {
              setStatus(v);
              void recarregar(v);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              status === v
                ? "bg-primary text-white"
                : "border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            {label}
          </button>
        ))}
        <div className="relative ml-auto">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && recarregar()}
            placeholder="Buscar título, marca o tienda…"
            className="rounded-lg border py-2 pl-8 pr-3 text-sm"
          />
        </div>
      </div>

      {cargando ? (
        <div className="flex justify-center py-10 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : itens.length === 0 ? (
        <p className="rounded-xl border bg-card p-10 text-center text-muted-foreground">
          Nenhum anúncio com esse filtro.
        </p>
      ) : (
        <div className="space-y-2">
          {itens.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3"
            >
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                {urlFoto(a.foto) ? (
                  <img src={urlFoto(a.foto)!} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <Tractor className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-bold text-foreground">{a.titulo}</p>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${BADGE[a.status] ?? ""}`}
                  >
                    {a.status}
                  </span>
                  {a.destaque && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
                </div>
                <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  {tipoLabel(a.tipo, "es")}
                  {a.marca ? ` · ${a.marca}` : ""} ·{" "}
                  {a.precoConsultar || a.preco == null
                    ? "Consultar"
                    : `${a.moeda === "USD" ? "US$" : "$U"} ${a.preco.toLocaleString("es-UY")}`}{" "}
                  · <Eye className="h-3.5 w-3.5" /> {a.views}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {a.empresa ? (
                    <Link
                      to="/m/$handle"
                      params={{ handle: a.empresa.handle }}
                      className="hover:underline"
                    >
                      @{a.empresa.handle}
                      {a.empresa.verificada && " ✔"}
                      {!a.empresa.ativa && " · (loja suspensa)"}
                    </Link>
                  ) : (
                    "—"
                  )}
                  {a.status === "RECHAZADO" && a.motivoRechazo
                    ? ` · motivo: ${a.motivoRechazo}`
                    : ""}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-1">
                {ocupado === a.id ? (
                  <Loader2 className="mx-2 h-4 w-4 animate-spin text-muted-foreground" />
                ) : (
                  <>
                    {a.status !== "ACTIVO" && (
                      <Btn
                        title="Aprobar / Activar"
                        tono="ok"
                        onClick={() => acao(a.id, "aprobar")}
                      >
                        <Check className="h-4 w-4" />
                      </Btn>
                    )}
                    {a.status !== "RECHAZADO" && (
                      <Btn title="Rechazar" tono="bad" onClick={() => rechazar(a.id)}>
                        <X className="h-4 w-4" />
                      </Btn>
                    )}
                    {a.status === "ACTIVO" && (
                      <Btn title="Pausar" onClick={() => acao(a.id, "pausar")}>
                        <PauseCircle className="h-4 w-4" />
                      </Btn>
                    )}
                    {a.destaque ? (
                      <Btn title="Quitar destacado" onClick={() => acao(a.id, "quitar_destaque")}>
                        <StarOff className="h-4 w-4" />
                      </Btn>
                    ) : (
                      <Btn title="Destacar (30 días)" onClick={() => acao(a.id, "destacar")}>
                        <Star className="h-4 w-4" />
                      </Btn>
                    )}
                    <Link
                      to="/maquina/$id"
                      params={{ id: String(a.id) }}
                      target="_blank"
                      title="Ver"
                      className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <Btn title="Borrar" tono="bad" onClick={() => borrar(a.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Btn>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ===================== LOJAS =====================
function Lojas({ inicial }: { inicial: any[] }) {
  const [itens, setItens] = useState(inicial);
  const [estado, setEstado] = useState("");
  const [q, setQ] = useState("");
  const [cargando, setCargando] = useState(false);
  const [ocupado, setOcupado] = useState<number | null>(null);

  const recarregar = async (est = estado, busca = q) => {
    setCargando(true);
    try {
      const r = await admListarEmpresasFn({ data: { estado: est || null, q: busca || null } });
      setItens(r);
    } finally {
      setCargando(false);
    }
  };

  const moderar = async (id: number, patch: any) => {
    setOcupado(id);
    try {
      await admModerarEmpresaFn({ data: { id, ...patch } });
      await recarregar();
    } finally {
      setOcupado(null);
    }
  };
  const bloquear = async (e: any) => {
    if (
      !e.bloqueado &&
      !confirm("¿Bloquear al dueño de esta tienda del marketplace? No podrá publicar ni calificar.")
    )
      return;
    setOcupado(e.id);
    try {
      await admBloquearFn({ data: { userId: e.userId, bloquear: !e.bloqueado } });
      await recarregar();
    } finally {
      setOcupado(null);
    }
  };

  const chips: Array<[string, string]> = [
    ["", "Todas"],
    ["activas", "Activas"],
    ["verificadas", "Verificadas"],
    ["suspensas", "Suspensas"],
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {chips.map(([v, label]) => (
          <button
            key={v}
            onClick={() => {
              setEstado(v);
              void recarregar(v);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              estado === v
                ? "bg-primary text-white"
                : "border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            {label}
          </button>
        ))}
        <div className="relative ml-auto">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && recarregar()}
            placeholder="Buscar nombre, @usuario o teléfono…"
            className="rounded-lg border py-2 pl-8 pr-3 text-sm"
          />
        </div>
      </div>

      {cargando ? (
        <div className="flex justify-center py-10 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : itens.length === 0 ? (
        <p className="rounded-xl border bg-card p-10 text-center text-muted-foreground">
          Nenhuma loja com esse filtro.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {itens.map((e) => (
            <div
              key={e.id}
              className={`rounded-xl border bg-card p-4 ${!e.ativa ? "opacity-70" : ""}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-emerald-700">
                  {urlFoto(e.logoUrl) ? (
                    <img src={urlFoto(e.logoUrl)!} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Store className="h-6 w-6" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate font-bold text-foreground">{e.nome}</p>
                    {e.verificada && <BadgeCheck className="h-4 w-4 shrink-0 text-sky-500" />}
                    {!e.ativa && (
                      <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                        SUSPENSA
                      </span>
                    )}
                  </div>
                  <Link
                    to="/m/$handle"
                    params={{ handle: e.handle }}
                    target="_blank"
                    className="flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    @{e.handle} <ExternalLink className="h-3 w-3" />
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <Tractor className="mr-0.5 inline h-3 w-3" /> {e.anunciosActivos} activos ·{" "}
                    <Users className="mr-0.5 inline h-3 w-3" /> {e.seguidores} ·{" "}
                    {e.ubicacion || e.departamento || "—"}
                    {e.telefoneWa ? ` · 📱 ${e.telefoneWa}` : ""}
                  </p>
                </div>
              </div>

              {/* Plano + limite */}
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
                <select
                  defaultValue={e.plano}
                  onChange={(ev) => moderar(e.id, { plano: ev.target.value })}
                  className="rounded-lg border bg-card px-2 py-1.5 text-xs"
                  title="Plan"
                >
                  <option value="GRATIS">GRATIS</option>
                  <option value="PRO">PRO</option>
                  <option value="VERIFICADO">VERIFICADO</option>
                </select>
                <label className="flex items-center gap-1 text-xs text-muted-foreground">
                  Límite:
                  <input
                    type="number"
                    defaultValue={e.limite}
                    min={0}
                    onBlur={(ev) => {
                      const n = Number(ev.target.value);
                      if (n !== e.limite) moderar(e.id, { limite_anuncios: n });
                    }}
                    className="w-16 rounded-lg border px-2 py-1 text-xs"
                  />
                </label>
                {ocupado === e.id && (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                )}
              </div>

              {/* Ações */}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => moderar(e.id, { verificada: !e.verificada })}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    e.verificada
                      ? "border bg-card text-muted-foreground hover:bg-muted"
                      : "bg-sky-500 text-white hover:bg-sky-600"
                  }`}
                >
                  <BadgeCheck className="h-4 w-4" />
                  {e.verificada ? "Quitar verificado" : "Verificar"}
                </button>
                <button
                  onClick={() => moderar(e.id, { ativa: !e.ativa })}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    e.ativa
                      ? "bg-red-50 text-red-700 hover:bg-red-100"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  {e.ativa ? (
                    <ShieldOff className="h-4 w-4" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                  {e.ativa ? "Suspender" : "Reactivar"}
                </button>
                <button
                  onClick={() => bloquear(e)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    e.bloqueado
                      ? "bg-amber-500 text-white hover:bg-amber-600"
                      : "border bg-card text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <ShieldAlert className="h-4 w-4" />
                  {e.bloqueado ? "Desbloquear dueño" : "Bloquear dueño"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ===================== DENÚNCIAS =====================
const MOTIVO_LABEL: Record<string, string> = {
  fraude: "Fraude / estafa",
  vendido: "Ya vendida",
  spam: "Spam / duplicado",
  ofensivo: "Ofensivo",
  otro: "Otro",
};

function Denuncias({ inicial }: { inicial: any[] }) {
  const [itens, setItens] = useState(inicial);
  const [status, setStatus] = useState("PENDIENTE");
  const [cargando, setCargando] = useState(false);
  const [ocupado, setOcupado] = useState<number | null>(null);

  const recarregar = async (st: string) => {
    setCargando(true);
    try {
      setItens(await admDenunciasFn({ data: { status: st || null } }));
    } finally {
      setCargando(false);
    }
  };
  const resolver = async (id: number) => {
    setOcupado(id);
    try {
      await admResolverDenunciaFn({ data: { id } });
      await recarregar(status);
    } finally {
      setOcupado(null);
    }
  };

  const chips: Array<[string, string]> = [
    ["PENDIENTE", "Pendientes"],
    ["REVISADO", "Revisadas"],
    ["", "Todas"],
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {chips.map(([v, label]) => (
          <button
            key={v}
            onClick={() => {
              setStatus(v);
              void recarregar(v);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              status === v
                ? "bg-primary text-white"
                : "border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {cargando ? (
        <div className="flex justify-center py-10 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : itens.length === 0 ? (
        <p className="rounded-xl border bg-card p-10 text-center text-muted-foreground">
          Nenhuma denúncia.
        </p>
      ) : (
        <div className="space-y-2">
          {itens.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3"
            >
              <Flag className="h-5 w-5 shrink-0 text-red-500" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                    {MOTIVO_LABEL[d.motivo] ?? d.motivo}
                  </span>
                  {d.status === "REVISADO" && (
                    <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                      REVISADO
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {new Date(d.creado).toLocaleDateString("es-UY")}
                  </span>
                </div>
                <p className="truncate text-sm font-bold text-foreground">
                  {d.anuncio ? d.anuncio.titulo : "(anuncio borrado)"}
                  {d.anuncio?.empresa ? ` · @${d.anuncio.empresa.handle}` : ""}
                </p>
                {d.texto && <p className="text-xs text-muted-foreground">“{d.texto}”</p>}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {d.anuncio && (
                  <Link
                    to="/maquina/$id"
                    params={{ id: String(d.anuncio.id) }}
                    target="_blank"
                    title="Ver anuncio"
                    className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                )}
                {ocupado === d.id ? (
                  <Loader2 className="mx-2 h-4 w-4 animate-spin text-muted-foreground" />
                ) : (
                  d.status !== "REVISADO" && (
                    <Btn title="Marcar revisado" tono="ok" onClick={() => resolver(d.id)}>
                      <Check className="h-4 w-4" />
                    </Btn>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ===================== CRECIMIENTO =====================
type Punto = {
  rotulo: string;
  visitas: number;
  views: number;
  contatos: number;
  anuncios: number;
  lojas: number;
};

function Crecimiento() {
  const [gran, setGran] = useState<"dia" | "semana" | "mes">("dia");
  const [data, setData] = useState<{ serie: Punto[]; totais: any } | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    setCargando(true);
    admCrescimentoFn({ data: { gran } })
      .then((r) => setData(r))
      .finally(() => setCargando(false));
  }, [gran]);

  const chips: Array<["dia" | "semana" | "mes", string]> = [
    ["dia", "Por día (30)"],
    ["semana", "Por semana (12)"],
    ["mes", "Por mes (12)"],
  ];

  const t = data?.totais;
  const kpis: Array<[string, number, string]> = t
    ? [
        ["Visitas", t.visitas, "text-emerald-600"],
        ["Vistas de anuncios", t.views, "text-slate-700"],
        ["Contactos WhatsApp", t.contatos, "text-emerald-700"],
        ["Anuncios nuevos", t.anuncios, "text-sky-600"],
        ["Tiendas nuevas", t.lojas, "text-amber-600"],
      ]
    : [];

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {chips.map(([v, label]) => (
          <button
            key={v}
            onClick={() => setGran(v)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              gran === v
                ? "bg-primary text-white"
                : "border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {kpis.map(([label, n, cor]) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <div className={`text-2xl font-black ${cor}`}>{(n ?? 0).toLocaleString("es-UY")}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border bg-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <TrendingUp className="h-4 w-4 text-emerald-600" /> Visitas al marketplace
          </h3>
          <div className="flex gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Visitas
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-500" /> Contactos
            </span>
          </div>
        </div>
        {cargando || !data ? (
          <div className="flex justify-center py-12 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <GraficoCrescimento serie={data.serie} gran={gran} />
        )}
      </div>
    </div>
  );
}

function GraficoCrescimento({ serie, gran }: { serie: Punto[]; gran: string }) {
  const W = 760;
  const H = 220;
  const pad = 28;
  const n = serie.length;
  const max = Math.max(1, ...serie.map((p) => p.visitas));
  const bw = (W - pad * 2) / n;
  const barW = Math.max(3, bw * 0.6);
  const y = (v: number) => H - pad - (v / max) * (H - pad * 2);
  const maxC = Math.max(1, ...serie.map((p) => p.contatos));
  const yc = (v: number) => H - pad - (v / maxC) * (H - pad * 2);
  const pts = serie.map((p, i) => `${pad + i * bw + bw / 2},${yc(p.contatos)}`).join(" ");
  const curto = (r: string) =>
    gran === "mes" ? r.slice(5) : gran === "dia" ? r.slice(8) : r.slice(5);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="crecimiento">
      <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="#e2e8f0" />
      {serie.map((p, i) => (
        <g key={p.rotulo}>
          <rect
            x={pad + i * bw + (bw - barW) / 2}
            y={y(p.visitas)}
            width={barW}
            height={Math.max(0, H - pad - y(p.visitas))}
            rx="2"
            fill="#10b981"
          >
            <title>{`${p.rotulo}: ${p.visitas} visitas, ${p.contatos} contactos`}</title>
          </rect>
          {(n <= 12 || i % 5 === 0 || i === n - 1) && (
            <text
              x={pad + i * bw + bw / 2}
              y={H - 8}
              textAnchor="middle"
              fontSize="9"
              fill="#94a3b8"
            >
              {curto(p.rotulo)}
            </text>
          )}
        </g>
      ))}
      {serie.some((p) => p.contatos > 0) && (
        <polyline points={pts} fill="none" stroke="#f59e0b" strokeWidth="2" />
      )}
    </svg>
  );
}

// ===================== VERIFICACIONES =====================
function Verificaciones({ inicial }: { inicial: any[] }) {
  const [itens, setItens] = useState(inicial);
  const [ocupado, setOcupado] = useState<number | null>(null);

  const resolver = async (id: number, aprobar: boolean) => {
    setOcupado(id);
    try {
      await admResolverVerificacionFn({ data: { id, aprobar } });
      setItens((xs) => xs.filter((v) => v.id !== id));
    } finally {
      setOcupado(null);
    }
  };

  if (itens.length === 0)
    return (
      <p className="rounded-xl border bg-card p-10 text-center text-muted-foreground">
        Nenhum pedido de verificação pendente.
      </p>
    );

  return (
    <div className="space-y-2">
      {itens.map((v) => (
        <div key={v.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3">
          <BadgeCheck className="h-5 w-5 shrink-0 text-sky-500" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground">
              {v.empresa ? `${v.empresa.nome} · @${v.empresa.handle}` : "(loja removida)"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {v.nombre ? `${v.nombre} · ` : ""}
              {v.documento ? `Doc: ${v.documento}` : "sin documento"} ·{" "}
              {new Date(v.creado).toLocaleDateString("es-UY")}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {ocupado === v.id ? (
              <Loader2 className="mx-2 h-4 w-4 animate-spin text-muted-foreground" />
            ) : (
              <>
                {v.empresa && (
                  <Link
                    to="/m/$handle"
                    params={{ handle: v.empresa.handle }}
                    target="_blank"
                    title="Ver tienda"
                    className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                )}
                <Btn title="Aprobar" tono="ok" onClick={() => resolver(v.id, true)}>
                  <Check className="h-4 w-4" />
                </Btn>
                <Btn title="Rechazar" tono="bad" onClick={() => resolver(v.id, false)}>
                  <X className="h-4 w-4" />
                </Btn>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function Btn({
  title,
  tono,
  onClick,
  children,
}: {
  title: string;
  tono?: "ok" | "bad";
  onClick: () => void;
  children: React.ReactNode;
}) {
  const cor =
    tono === "ok"
      ? "text-emerald-700 hover:bg-emerald-50"
      : tono === "bad"
        ? "text-red-600 hover:bg-red-50"
        : "text-muted-foreground hover:bg-muted";
  return (
    <button title={title} onClick={onClick} className={`rounded-lg p-2 transition ${cor}`}>
      {children}
    </button>
  );
}
