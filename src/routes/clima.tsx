import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useRef, type ComponentType } from "react";
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Wind,
  Droplets,
  Thermometer,
  Sunrise,
  Sunset,
  MapPin,
  Navigation,
  Snowflake,
  AlertTriangle,
  SprayCan,
  CalendarDays,
  Gauge,
  Loader2,
  Eye,
  Cloud,
  Flame,
  Zap,
  Sprout,
  Waves,
  Search,
  X,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { useT, tr, linksIdioma, type Idioma } from "@/lib/idioma";
import {
  obterClima,
  temperaturasCidades,
  buscarLugar,
  descreverCodigo,
  rosaDosVentos,
  type GrupoClima,
  type Aviso,
  type ClimaOk,
  type RiscoFogo,
  type BalancoHidrico,
  type Lugar,
} from "@/lib/clima";
import { cidadesDoIdioma, type CidadeClima } from "@/lib/clima-cidades";

export const Route = createFileRoute("/clima")({
  head: ({ match }) => {
    const idioma: Idioma = match.context?.idioma ?? "es";
    const t = (es: string, pt: string) => tr(idioma, es, pt);
    const titulo = t(
      "Clima del agro hoy y 7 días por ciudad — Uruguay | AGRO PARTS Clima",
      "Clima do agro hoje e 7 dias por cidade — Brasil | AGRO PARTS Clima",
    );
    return {
      meta: [
        { title: titulo },
        {
          name: "description",
          content: t(
            "Clima y pronóstico agrícola de 7 días por ciudad en todo Uruguay: lluvia por hora, viento, heladas, riesgo de incendio, balance hídrico, mapa del clima y ventana para pulverizar. Para el productor agrícola.",
            "Clima e previsão agrícola de 7 dias por cidade em todo o Brasil: chuva por hora, vento, geada, risco de incêndio, balanço hídrico, mapa do clima e janela para pulverizar. Para o produtor rural.",
          ),
        },
        { property: "og:title", content: titulo },
      ],
      links: [...linksIdioma("/clima", idioma)],
    };
  },
  loader: async () => {
    const { obterClima: fn } = await import("@/lib/clima");
    const clima = await fn({ data: {} }).catch(() => ({ ok: false as const, erro: "falha" }));
    return { clima };
  },
  component: ClimaPage,
});

// ---------------------------------------------------------------- ícones por grupo de clima
const ICONE_DIA: Record<GrupoClima, ComponentType<{ className?: string }>> = {
  limpo: Sun,
  nuvem: CloudSun,
  nevoa: CloudFog,
  garoa: CloudDrizzle,
  chuva: CloudRain,
  pancada: CloudRain,
  neve: CloudSnow,
  trovoada: CloudLightning,
};
const ICONE_NOITE: Record<GrupoClima, ComponentType<{ className?: string }>> = {
  ...ICONE_DIA,
  limpo: Moon,
  nuvem: CloudMoon,
};
const iconeDe = (codigo: number, dia: boolean) => {
  const g = descreverCodigo(codigo).grupo;
  return (dia ? ICONE_DIA : ICONE_NOITE)[g];
};

// Fundo do hero conforme a condição e dia/noite.
const fundoHero = (grupo: GrupoClima, dia: boolean): string => {
  if (!dia) return "from-slate-900 via-slate-800 to-indigo-950";
  switch (grupo) {
    case "limpo":
      return "from-sky-500 via-sky-400 to-amber-300";
    case "nuvem":
    case "nevoa":
      return "from-slate-500 via-slate-400 to-sky-300";
    case "chuva":
    case "garoa":
    case "pancada":
      return "from-slate-700 via-slate-600 to-sky-700";
    case "trovoada":
      return "from-slate-900 via-indigo-800 to-slate-700";
    case "neve":
      return "from-sky-300 via-slate-200 to-white";
    default:
      return "from-sky-600 via-sky-500 to-sky-400";
  }
};

// ---------------------------------------------------------------- formatação
// Determinística (sem Intl e sem fuso): as datas da Open-Meteo vêm como texto local
// "YYYY-MM-DDTHH:MM"; interpretá-las com new Date()/Intl divergiria entre servidor e cliente
// (fuso e dados ICU diferentes) e quebraria a hidratação. 24h é o padrão no UY/BR.
const DIAS_SEMANA: Record<Idioma, string[]> = {
  es: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"],
  pt: ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"],
};
const partesISO = (iso: string) => {
  const [d, h = ""] = iso.split("T");
  const [y, mo, da] = d.split("-").map(Number);
  const [hh = "0", mi = "00"] = h.split(":");
  return { y, mo, da, hh: Number(hh), mi };
};
const diaCurto = (iso: string, idioma: Idioma) => {
  const { y, mo, da } = partesISO(iso);
  const wd = new Date(Date.UTC(y, (mo || 1) - 1, da || 1)).getUTCDay();
  return `${DIAS_SEMANA[idioma][wd]}, ${String(da).padStart(2, "0")}/${String(mo).padStart(2, "0")}`;
};
const horaCurta = (iso: string) => {
  const { hh, mi } = partesISO(iso);
  return `${String(hh).padStart(2, "0")}:${mi}`;
};

// Camadas do mapa Windy (overlay).
const CAMADAS: { id: string; es: string; pt: string }[] = [
  { id: "rain", es: "Lluvia", pt: "Chuva" },
  { id: "wind", es: "Viento", pt: "Vento" },
  { id: "temp", es: "Temp.", pt: "Temp." },
  { id: "clouds", es: "Nubes", pt: "Nuvens" },
  { id: "satellite", es: "Satélite", pt: "Satélite" },
  { id: "cape", es: "Tormenta", pt: "Tempestade" },
];

// Nível do risco de incêndio → estilo + rótulo.
const NIVEL_FOGO: Record<
  RiscoFogo["nivel"],
  { cls: string; barra: string; es: string; pt: string }
> = {
  baixo: { cls: "text-emerald-700", barra: "bg-emerald-500", es: "Bajo", pt: "Baixo" },
  moderado: { cls: "text-amber-700", barra: "bg-amber-500", es: "Moderado", pt: "Moderado" },
  alto: { cls: "text-orange-700", barra: "bg-orange-500", es: "Alto", pt: "Alto" },
  extremo: { cls: "text-red-700", barra: "bg-red-600", es: "Extremo", pt: "Extremo" },
};

// ---------------------------------------------------------------- avisos agronômicos (texto)
const ESTILO_AVISO: Record<
  Aviso["tipo"],
  { cls: string; Icone: ComponentType<{ className?: string }> }
> = {
  geada: { cls: "border-sky-300 bg-sky-50 text-sky-800", Icone: Snowflake },
  chuva_forte: { cls: "border-indigo-300 bg-indigo-50 text-indigo-800", Icone: CloudRain },
  vento: { cls: "border-amber-300 bg-amber-50 text-amber-800", Icone: Wind },
  calor: { cls: "border-red-300 bg-red-50 text-red-800", Icone: Thermometer },
  sem_chuva: { cls: "border-orange-300 bg-orange-50 text-orange-800", Icone: Sun },
  janela_pulverizacao: {
    cls: "border-emerald-300 bg-emerald-50 text-emerald-800",
    Icone: SprayCan,
  },
  incendio: { cls: "border-orange-300 bg-orange-50 text-orange-800", Icone: Flame },
  tormenta: { cls: "border-violet-300 bg-violet-50 text-violet-800", Icone: Zap },
};

function textoAviso(a: Aviso, idioma: Idioma): { titulo: string; detalhe: string } {
  const t = (es: string, pt: string) => tr(idioma, es, pt);
  const quando = a.dia ? diaCurto(a.dia, idioma) : "";
  const hora = a.dia ? horaCurta(a.dia) : "";
  switch (a.tipo) {
    case "geada":
      return {
        titulo: t("Riesgo de helada", "Risco de geada"),
        detalhe: t(`${quando} · mínima de ${a.valor}°C`, `${quando} · mínima de ${a.valor}°C`),
      };
    case "chuva_forte":
      return {
        titulo: t("Lluvia fuerte", "Chuva forte"),
        detalhe: t(`${quando} · hasta ${a.valor} mm`, `${quando} · até ${a.valor} mm`),
      };
    case "vento":
      return {
        titulo: t("Viento fuerte — evitá pulverizar", "Vento forte — evite pulverizar"),
        detalhe: t(`${quando} · ${a.valor} km/h`, `${quando} · ${a.valor} km/h`),
      };
    case "calor":
      return {
        titulo: t("Ola de calor", "Onda de calor"),
        detalhe: t(`${quando} · máxima de ${a.valor}°C`, `${quando} · máxima de ${a.valor}°C`),
      };
    case "sem_chuva":
      return {
        titulo: t("Poca lluvia esta semana", "Pouca chuva nesta semana"),
        detalhe: t(`Acumulado ~${a.valor} mm en 7 días`, `Acúmulo ~${a.valor} mm em 7 dias`),
      };
    case "janela_pulverizacao":
      return {
        titulo: t("Buena ventana para pulverizar", "Boa janela para pulverizar"),
        detalhe: t(
          `${quando} a las ${hora} · viento suave, sin lluvia`,
          `${quando} às ${hora} · vento leve, sem chuva`,
        ),
      };
    case "incendio":
      return {
        titulo: t("Riesgo de incendio", "Risco de incêndio"),
        detalhe: t(
          `Índice ${a.valor}/100 · cuidado con quemas`,
          `Índice ${a.valor}/100 · cuidado com queimadas`,
        ),
      };
    case "tormenta":
      return {
        titulo: t("Tormenta a la vista", "Tempestade à vista"),
        detalhe: t(`${quando} · posible granizo y rayos`, `${quando} · possível granizo e raios`),
      };
  }
}

// ================================================================ página
function ClimaPage() {
  const { clima: inicial } = Route.useLoaderData();
  const { t, idioma } = useT();
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [gpsErro, setGpsErro] = useState<string | null>(null);

  const { data: clima = inicial, isFetching } = useQuery({
    queryKey: ["clima", coords?.lat ?? null, coords?.lon ?? null],
    queryFn: () => obterClima({ data: coords ?? {} }),
    initialData: coords ? undefined : inicial,
    staleTime: 10 * 60 * 1000,
  });

  const irPara = (lat: number, lon: number) => {
    setGpsErro(null);
    setCoords({ lat, lon });
  };

  const usarMinhaLocalizacao = () => {
    if (!navigator.geolocation) {
      setGpsErro(
        t(
          "Tu navegador no comparte la ubicación. Buscá tu ciudad abajo.",
          "Seu navegador não compartilha a localização. Busque sua cidade abaixo.",
        ),
      );
      return;
    }
    setGpsErro(null);
    setBuscando(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setBuscando(false);
      },
      (err) => {
        setBuscando(false);
        setGpsErro(
          err.code === err.PERMISSION_DENIED
            ? t(
                "Permiso denegado. Activá la ubicación para este sitio o buscá tu ciudad.",
                "Permissão negada. Ative a localização para este site ou busque sua cidade.",
              )
            : t(
                "No pudimos obtener tu ubicación. Probá de nuevo o buscá tu ciudad.",
                "Não foi possível obter sua localização. Tente de novo ou busque sua cidade.",
              ),
        );
      },
      { timeout: 10000, enableHighAccuracy: true, maximumAge: 60000 },
    );
  };

  return (
    <div className="min-h-screen bg-zinc-100">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-3 py-5 md:px-4 md:py-8">
        <div className="mb-4">
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 md:text-3xl">
            {t("Clima del campo", "Clima do campo")}
          </h1>
          <p className="text-sm text-zinc-500">
            {t(
              "Pronóstico pensado para el productor: lluvia, viento, heladas y ventana para pulverizar.",
              "Previsão pensada para o produtor: chuva, vento, geada e janela para pulverizar.",
            )}
          </p>
        </div>

        {!clima || !clima.ok ? (
          <div className="rounded-2xl bg-white p-10 text-center text-zinc-500 shadow-sm">
            {t(
              "No pudimos cargar el clima ahora. Probá de nuevo en unos minutos.",
              "Não foi possível carregar o clima agora. Tente de novo em alguns minutos.",
            )}
          </div>
        ) : (
          <PainelClima
            clima={clima}
            idioma={idioma}
            acaoGps={{
              carregando: isFetching || buscando,
              aoUsar: usarMinhaLocalizacao,
              erro: gpsErro,
              aoEscolherLugar: irPara,
            }}
          />
        )}

        <ClimaPorCidade idioma={idioma} />
      </main>
    </div>
  );
}

// Nomes dos estados (BR) para agrupar as cidades do pillar.
const UF_NOME_HUB: Record<string, string> = {
  RS: "Rio Grande do Sul",
  SC: "Santa Catarina",
  PR: "Paraná",
  SP: "São Paulo",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  GO: "Goiás",
  PI: "Piauí",
  BA: "Bahia",
  MA: "Maranhão",
  TO: "Tocantins",
  PE: "Pernambuco",
  CE: "Ceará",
  RN: "Rio Grande do Norte",
  PB: "Paraíba",
  SE: "Sergipe",
  AL: "Alagoas",
  MG: "Minas Gerais",
};
const ORDEM_UF = [
  "RS",
  "SC",
  "PR",
  "SP",
  "MT",
  "MS",
  "GO",
  "PI",
  "MA",
  "TO",
  "BA",
  "PE",
  "CE",
  "RN",
  "PB",
  "SE",
  "AL",
  "MG",
];

// Pillar: links para todas as cidades (descoberta no Google + navegação). No /clima (es), cidades
// do Uruguai; no /pt/clima, cidades do Brasil agrupadas por estado.
function ClimaPorCidade({ idioma }: { idioma: Idioma }) {
  const t = (es: string, pt: string) => tr(idioma, es, pt);
  const cidades = cidadesDoIdioma(idioma);
  if (!cidades.length) return null;

  const grupos: { titulo: string; lista: CidadeClima[] }[] =
    idioma === "es"
      ? [{ titulo: "Uruguay", lista: cidades }]
      : ORDEM_UF.map((uf) => ({
          titulo: UF_NOME_HUB[uf] ?? uf,
          lista: cidades.filter((c) => c.uf === uf),
        })).filter((g) => g.lista.length > 0);

  return (
    <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm md:p-6">
      <h2 className="text-lg font-black text-zinc-900">
        {t("Clima del agro por ciudad", "Clima do agro por cidade")}
      </h2>
      <p className="mb-4 text-sm text-zinc-500">
        {t(
          "Pronóstico agrícola de 7 días para las principales zonas productivas de Uruguay.",
          "Previsão agrícola de 7 dias para as principais regiões produtoras do Brasil.",
        )}
      </p>
      <div className="space-y-4">
        {grupos.map((g) => (
          <div key={g.titulo}>
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-zinc-400">
              {g.titulo}
            </div>
            <div className="flex flex-wrap gap-2">
              {g.lista.map((c) => (
                <Link
                  key={c.slug}
                  to="/clima/$ciudad"
                  params={{ ciudad: c.slug }}
                  className="rounded-full bg-zinc-100 px-3 py-1.5 text-sm font-semibold text-zinc-700 transition hover:bg-primary hover:text-white"
                >
                  {t("Clima en", "Clima em")} {c.nome}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// Busca de cidade/localidade (geocoding): o cliente digita e escolhe o ponto da previsão.
function BuscaLugar({
  idioma,
  aoEscolher,
}: {
  idioma: Idioma;
  aoEscolher: (lat: number, lon: number) => void;
}) {
  const t = (es: string, pt: string) => tr(idioma, es, pt);
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Lugar[]>([]);
  const [aberto, setAberto] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pedido = useRef(0);

  const aoDigitar = (v: string) => {
    setQ(v);
    if (timer.current) clearTimeout(timer.current);
    if (v.trim().length < 2) {
      setRes([]);
      setAberto(false);
      setCarregando(false);
      return;
    }
    setCarregando(true);
    setAberto(true);
    const meu = ++pedido.current;
    timer.current = setTimeout(async () => {
      try {
        const r = await buscarLugar({ data: { q: v, lang: idioma } });
        if (meu !== pedido.current) return; // chegou resultado antigo
        setRes(r);
      } catch {
        if (meu === pedido.current) setRes([]);
      } finally {
        if (meu === pedido.current) setCarregando(false);
      }
    }, 350);
  };

  const limpar = () => {
    setQ("");
    setRes([]);
    setAberto(false);
    setCarregando(false);
  };

  const escolher = (l: Lugar) => {
    aoEscolher(l.lat, l.lon);
    setAberto(false);
    setQ(l.regiao ? `${l.nome}, ${l.regiao}` : l.nome);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 shadow">
        <Search className="h-4 w-4 shrink-0 text-zinc-400" />
        <input
          type="text"
          value={q}
          onChange={(e) => aoDigitar(e.target.value)}
          onFocus={() => res.length > 0 && setAberto(true)}
          placeholder={t("Buscar ciudad o localidad…", "Buscar cidade ou localidade…")}
          className="w-full min-w-0 bg-transparent text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
          aria-label={t("Buscar ubicación", "Buscar localização")}
        />
        {carregando ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-zinc-400" />
        ) : q ? (
          <button
            type="button"
            onClick={limpar}
            aria-label={t("Limpiar", "Limpar")}
            className="shrink-0 text-zinc-400 transition hover:text-zinc-700"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      {aberto && (res.length > 0 || (!carregando && q.trim().length >= 2)) && (
        <ul className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-xl bg-white py-1 text-left shadow-xl ring-1 ring-black/5">
          {res.length > 0 ? (
            res.map((l, i) => (
              <li key={`${l.lat},${l.lon},${i}`}>
                <button
                  type="button"
                  onClick={() => escolher(l)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-700 transition hover:bg-zinc-100"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-primary" />
                  <span className="truncate">
                    <span className="font-semibold text-zinc-900">{l.nome}</span>
                    {l.regiao ? `, ${l.regiao}` : ""}
                    {l.pais ? ` · ${l.pais}` : ""}
                  </span>
                </button>
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-sm text-zinc-400">
              {t("Sin resultados", "Sem resultados")}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

// Painel reutilizável (home /clima e páginas de cidade /clima/$ciudad). Quando recebe `acaoGps`,
// mostra o botão "usar minha localização"; `nomeLocal` sobrescreve o nome exibido.
export function PainelClima({
  clima,
  idioma,
  nomeLocal: nomeLocalProp,
  acaoGps,
}: {
  clima: ClimaOk;
  idioma: Idioma;
  nomeLocal?: string;
  acaoGps?: {
    carregando: boolean;
    aoUsar: () => void;
    erro?: string | null;
    aoEscolherLugar?: (lat: number, lon: number) => void;
  };
}) {
  const t = (es: string, pt: string) => tr(idioma, es, pt);
  const [diaSel, setDiaSel] = useState(0);
  const [camada, setCamada] = useState<string>("rain");
  const { local, atual, horas, dias, avisos, acumulo7d, fogo, balanco } = clima;
  const cond = descreverCodigo(atual.codigo);
  const IconeAtual = iconeDe(atual.codigo, atual.dia);
  const nomeLocal =
    nomeLocalProp ??
    (local.preciso
      ? t("Mi ubicación", "Minha localização")
      : local.cidade || t("Tu región", "Sua região"));

  const horas24 = horas.slice(0, 24);
  const maxChuva = Math.max(1, ...horas24.map((h) => h.chuva));

  return (
    <div className="space-y-5">
      {/* HERO — condição atual */}
      <section
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${fundoHero(
          cond.grupo,
          atual.dia,
        )} p-6 text-white shadow-lg md:p-8`}
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-white/90">
              <MapPin className="h-4 w-4" />
              {nomeLocal}
              {local.regiao && !local.preciso ? `, ${local.regiao}` : ""}
            </div>
            <div className="flex items-center gap-4">
              <IconeAtual className="h-16 w-16 shrink-0 drop-shadow md:h-20 md:w-20" />
              <div>
                <div className="text-6xl font-black leading-none drop-shadow md:text-7xl">
                  {atual.temp}°
                </div>
                <div className="mt-1 text-lg font-semibold text-white/90">
                  {tr(idioma, cond.es, cond.pt)}
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:w-auto">
            <Metrica
              Icone={Thermometer}
              rotulo={t("Sensación", "Sensação")}
              valor={`${atual.sensacao}°`}
            />
            <Metrica
              Icone={Wind}
              rotulo={t("Viento", "Vento")}
              valor={`${atual.vento} km/h ${rosaDosVentos(atual.direcao)}`}
            />
            <Metrica
              Icone={Droplets}
              rotulo={t("Humedad", "Umidade")}
              valor={`${atual.umidade}%`}
            />
            <Metrica
              Icone={CloudRain}
              rotulo={t("Lluvia ahora", "Chuva agora")}
              valor={`${atual.chuva} mm`}
            />
          </div>
        </div>

        {acaoGps && (
          <div className="mt-5 space-y-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                onClick={acaoGps.aoUsar}
                disabled={acaoGps.carregando}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-zinc-900 shadow transition hover:bg-white disabled:opacity-60"
              >
                {acaoGps.carregando ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Navigation className="h-4 w-4" />
                )}
                {t("Usar mi ubicación", "Usar minha localização")}
              </button>
              {acaoGps.aoEscolherLugar && (
                <div className="sm:max-w-sm sm:flex-1">
                  <BuscaLugar idioma={idioma} aoEscolher={acaoGps.aoEscolherLugar} />
                </div>
              )}
            </div>
            {acaoGps.erro ? (
              <p className="flex items-center gap-1.5 rounded-lg bg-red-900/30 px-3 py-1.5 text-xs font-semibold text-white">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                {acaoGps.erro}
              </p>
            ) : !local.preciso ? (
              <span className="block text-xs text-white/80">
                {t(
                  "Mostramos tu región por el IP. Tocá el botón o buscá tu ciudad para el pronóstico exacto.",
                  "Mostramos sua região pelo IP. Toque no botão ou busque sua cidade para a previsão exata.",
                )}
              </span>
            ) : (
              <span className="block text-xs text-white/80">
                {t("Mostrando el pronóstico de tu punto.", "Mostrando a previsão do seu ponto.")}
              </span>
            )}
          </div>
        )}
      </section>

      {/* DADOS ATUAIS COMPLETOS */}
      <section className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-3 shadow-sm sm:grid-cols-3 lg:grid-cols-6">
        <DadoAtual Icone={Wind} rotulo={t("Ráfagas", "Rajadas")} valor={`${atual.rajada} km/h`} />
        <DadoAtual Icone={Gauge} rotulo={t("Presión", "Pressão")} valor={`${atual.pressao} hPa`} />
        <DadoAtual
          Icone={Eye}
          rotulo={t("Visibilidad", "Visibilidade")}
          valor={`${atual.visibilidade} km`}
        />
        <DadoAtual Icone={Cloud} rotulo={t("Nubes", "Nuvens")} valor={`${atual.nuvens}%`} />
        <DadoAtual Icone={Sun} rotulo={t("Índice UV", "Índice UV")} valor={`${atual.uv}`} />
        <DadoAtual
          Icone={Sprout}
          rotulo={t("Suelo", "Solo")}
          valor={`${atual.soloTemp}° · ${Math.round(atual.soloUmidade * 100)}%`}
        />
      </section>

      {/* AVISOS AGRONÔMICOS */}
      {avisos.length > 0 && (
        <section>
          <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-zinc-500">
            <AlertTriangle className="h-4 w-4" /> {t("Avisos para tu campo", "Avisos para o campo")}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {avisos.map((a, i) => {
              const { cls, Icone } = ESTILO_AVISO[a.tipo];
              const txt = textoAviso(a, idioma);
              return (
                <div key={i} className={`flex items-start gap-3 rounded-2xl border p-4 ${cls}`}>
                  <Icone className="mt-0.5 h-6 w-6 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold leading-tight">{txt.titulo}</p>
                    <p className="text-sm opacity-90">{txt.detalhe}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* RISCO DE INCÊNDIO + BALANÇO HÍDRICO */}
      <section className="grid gap-4 md:grid-cols-2">
        <CartaoFogo fogo={fogo} idioma={idioma} />
        <CartaoBalanco balanco={balanco} idioma={idioma} />
      </section>

      {/* SLIDER DE DIAS */}
      <section className="rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-zinc-500">
          <CalendarDays className="h-4 w-4" /> {t("Próximos 7 días", "Próximos 7 dias")}
        </h2>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
          {dias.map((d, i) => {
            const Icone = iconeDe(d.codigo, true);
            const sel = i === diaSel;
            return (
              <button
                key={d.data}
                onClick={() => setDiaSel(i)}
                className={`flex w-[88px] shrink-0 flex-col items-center gap-1 rounded-xl p-3 text-center transition ${
                  sel ? "bg-primary text-white" : "bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                <span className="text-xs font-bold capitalize">
                  {i === 0 ? t("Hoy", "Hoje") : diaCurto(d.data, idioma).split(" ")[0]}
                </span>
                <Icone className={`h-7 w-7 ${sel ? "" : "text-primary"}`} />
                <span className="text-sm font-black">
                  {d.max}° <span className={sel ? "text-white/70" : "text-zinc-400"}>{d.min}°</span>
                </span>
                <span
                  className={`flex items-center gap-0.5 text-[11px] font-semibold ${
                    sel ? "text-white/90" : "text-sky-600"
                  }`}
                >
                  <Droplets className="h-3 w-3" />
                  {d.chuva} mm
                </span>
              </button>
            );
          })}
        </div>

        {/* Detalhe do dia selecionado */}
        <DetalheDia dia={dias[diaSel]} idioma={idioma} />
      </section>

      {/* CHUVA POR HORA */}
      <section className="rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-zinc-500">
          <CloudRain className="h-4 w-4" /> {t("Lluvia por hora (24 h)", "Chuva por hora (24 h)")}
        </h2>
        <div className="flex items-end gap-1 overflow-x-auto pb-1 [scrollbar-width:thin]">
          {horas24.map((h) => (
            <div key={h.hora} className="flex w-9 shrink-0 flex-col items-center gap-1">
              <span className="text-[10px] font-bold text-sky-600">
                {h.chuvaProb > 0 ? `${h.chuvaProb}%` : ""}
              </span>
              <div
                className="flex w-5 items-end rounded-t bg-sky-100"
                style={{ height: 70 }}
                title={`${h.chuva} mm`}
              >
                <div
                  className="w-full rounded-t bg-sky-500"
                  style={{ height: `${Math.min(100, (h.chuva / maxChuva) * 100)}%` }}
                />
              </div>
              <span className="text-[10px] text-zinc-500">
                {horaCurta(h.hora).replace(":00", "")}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* MAPA WINDY MULTICAMADAS (animado, com slider de dias) */}
      <section className="overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-zinc-500">
            <Gauge className="h-4 w-4" /> {t("Mapa del clima", "Mapa do clima")}
          </h2>
          <div className="flex flex-wrap gap-1">
            {CAMADAS.map((c) => (
              <button
                key={c.id}
                onClick={() => setCamada(c.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  camada === c.id
                    ? "bg-primary text-white"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                {tr(idioma, c.es, c.pt)}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-xl" style={{ aspectRatio: "16 / 10" }}>
          <iframe
            key={`${local.lat},${local.lon},${camada}`}
            title={t("Mapa del clima", "Mapa do clima")}
            className="h-full w-full border-0"
            loading="lazy"
            src={`https://embed.windy.com/embed2.html?lat=${local.lat}&lon=${local.lon}&detailLat=${local.lat}&detailLon=${local.lon}&zoom=7&level=surface&overlay=${camada}&menu=&message=true&marker=true&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=km%2Fh&metricTemp=%C2%B0C&radarRange=-1`}
          />
        </div>
        <p className="mt-2 text-xs text-zinc-400">
          {t(
            "Mapa animado: tocá una capa arriba y usá la línea de tiempo del mapa para ver los próximos días.",
            "Mapa animado: toque numa camada acima e use a linha do tempo do mapa para ver os próximos dias.",
          )}
        </p>
      </section>

      {/* MAPA DE TEMPERATURAS POR CIDADE */}
      <MapaCidades idioma={idioma} />

      <p className="pb-6 text-center text-xs text-zinc-400">
        {t(
          "Datos de Open-Meteo y Windy. Acumulado de lluvia 7 días: ",
          "Dados de Open-Meteo e Windy. Acúmulo de chuva 7 dias: ",
        )}
        <strong className="text-zinc-600">{acumulo7d} mm</strong>.
      </p>
    </div>
  );
}

function Metrica({
  Icone,
  rotulo,
  valor,
}: {
  Icone: ComponentType<{ className?: string }>;
  rotulo: string;
  valor: string;
}) {
  return (
    <div className="rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
      <div className="flex items-center gap-1 text-xs font-semibold text-white/80">
        <Icone className="h-3.5 w-3.5" /> {rotulo}
      </div>
      <div className="mt-0.5 text-base font-black">{valor}</div>
    </div>
  );
}

function DetalheDia({ dia, idioma }: { dia: ClimaOk["dias"][number]; idioma: Idioma }) {
  const t = (es: string, pt: string) => tr(idioma, es, pt);
  const itens = [
    {
      Icone: CloudRain,
      rotulo: t("Lluvia", "Chuva"),
      valor: `${dia.chuva} mm · ${dia.chuvaProb}%`,
    },
    { Icone: Wind, rotulo: t("Viento", "Vento"), valor: `${dia.vento} km/h` },
    { Icone: Gauge, rotulo: t("Ráfagas", "Rajadas"), valor: `${dia.rajada} km/h` },
    { Icone: Sun, rotulo: t("Índice UV", "Índice UV"), valor: `${dia.uv}` },
    { Icone: Droplets, rotulo: t("Evapotransp.", "Evapotransp."), valor: `${dia.et0} mm` },
    {
      Icone: Sunrise,
      rotulo: t("Amanecer", "Nascer do sol"),
      valor: dia.nascer ? horaCurta(dia.nascer) : "—",
    },
    {
      Icone: Sunset,
      rotulo: t("Atardecer", "Pôr do sol"),
      valor: dia.por ? horaCurta(dia.por) : "—",
    },
  ];
  return (
    <div className="mt-4 grid grid-cols-2 gap-2 border-t border-zinc-100 pt-4 sm:grid-cols-3 lg:grid-cols-4">
      {itens.map((it, i) => (
        <div key={i} className="flex items-center gap-2 rounded-xl bg-zinc-50 p-2.5">
          <it.Icone className="h-5 w-5 shrink-0 text-primary" />
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-zinc-500">{it.rotulo}</div>
            <div className="truncate text-sm font-bold text-zinc-800">{it.valor}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function DadoAtual({
  Icone,
  rotulo,
  valor,
}: {
  Icone: ComponentType<{ className?: string }>;
  rotulo: string;
  valor: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-zinc-50 p-2.5">
      <Icone className="h-5 w-5 shrink-0 text-primary" />
      <div className="min-w-0">
        <div className="text-[11px] font-semibold text-zinc-500">{rotulo}</div>
        <div className="truncate text-sm font-bold text-zinc-800">{valor}</div>
      </div>
    </div>
  );
}

function CartaoFogo({ fogo, idioma }: { fogo: RiscoFogo; idioma: Idioma }) {
  const t = (es: string, pt: string) => tr(idioma, es, pt);
  const info = NIVEL_FOGO[fogo.nivel];
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-zinc-500">
        <Flame className="h-4 w-4" /> {t("Riesgo de incendio", "Risco de incêndio")}
      </h2>
      <div className="flex items-end justify-between">
        <div className={`text-4xl font-black ${info.cls}`}>
          {fogo.indice}
          <span className="text-lg font-bold text-zinc-400">/100</span>
        </div>
        <span className={`rounded-full bg-zinc-50 px-3 py-1 text-sm font-bold ${info.cls}`}>
          {tr(idioma, info.es, info.pt)}
        </span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
        <div className={`h-full ${info.barra}`} style={{ width: `${fogo.indice}%` }} />
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        {t(
          `${fogo.diasSemChuva} días sin lluvia · temperatura, humedad y viento`,
          `${fogo.diasSemChuva} dias sem chuva · temperatura, umidade e vento`,
        )}
      </p>
    </div>
  );
}

function CartaoBalanco({ balanco, idioma }: { balanco: BalancoHidrico; idioma: Idioma }) {
  const t = (es: string, pt: string) => tr(idioma, es, pt);
  const deficit = balanco.saldo10d < 0;
  const minis = [
    { valor: `${balanco.chuva10d} mm`, rot: t("Lluvia 10 d", "Chuva 10 d") },
    { valor: `${balanco.chuva30d} mm`, rot: t("Lluvia 30 d", "Chuva 30 d") },
    { valor: `${balanco.et10d} mm`, rot: t("Evapotr. 10 d", "Evapotr. 10 d") },
  ];
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-zinc-500">
        <Waves className="h-4 w-4" /> {t("Balance hídrico", "Balanço hídrico")}
      </h2>
      <div className="grid grid-cols-3 gap-2 text-center">
        {minis.map((m, i) => (
          <div key={i} className="rounded-xl bg-zinc-50 p-2">
            <div className="text-base font-black text-zinc-800">{m.valor}</div>
            <div className="text-[11px] font-semibold text-zinc-500">{m.rot}</div>
          </div>
        ))}
      </div>
      <div
        className={`mt-3 rounded-xl p-3 text-center ${
          deficit ? "bg-orange-50 text-orange-800" : "bg-emerald-50 text-emerald-800"
        }`}
      >
        <div className="text-[11px] font-semibold">
          {t("Saldo 10 días (lluvia − evapotransp.)", "Saldo 10 dias (chuva − evapotransp.)")}
        </div>
        <div className="text-2xl font-black">
          {balanco.saldo10d > 0 ? "+" : ""}
          {balanco.saldo10d} mm
        </div>
        <div className="text-xs">
          {deficit
            ? t(
                "Déficit: el suelo pierde más agua de la que recibe",
                "Déficit: o solo perde mais água do que recebe",
              )
            : t("Superávit: agua disponible en el suelo", "Superávit: água disponível no solo")}
        </div>
      </div>
    </div>
  );
}

function MapaCidades({ idioma }: { idioma: Idioma }) {
  const t = (es: string, pt: string) => tr(idioma, es, pt);
  const { data: cidades = [] } = useQuery({
    queryKey: ["clima-cidades"],
    queryFn: () => temperaturasCidades(),
    staleTime: 15 * 60 * 1000,
  });
  if (!cidades.length) return null;
  const uy = cidades.filter((c) => c.pais === "UY");
  const br = cidades.filter((c) => c.pais === "BR");
  const grupo = (titulo: string, lista: typeof cidades) => (
    <div>
      <div className="mb-2 text-xs font-bold uppercase tracking-wide text-zinc-400">{titulo}</div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {lista.map((c) => {
          const Icone = iconeDe(c.codigo, true);
          return (
            <div key={c.nome} className="flex items-center gap-2 rounded-xl bg-zinc-50 p-2.5">
              <Icone className="h-6 w-6 shrink-0 text-primary" />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-zinc-600">{c.nome}</div>
                <div className="text-base font-black text-zinc-800">{c.temp}°</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-zinc-500">
        <MapPin className="h-4 w-4" />{" "}
        {t("Temperaturas ahora en la región", "Temperaturas agora na região")}
      </h2>
      <div className="space-y-4">
        {uy.length > 0 && grupo("Uruguay", uy)}
        {br.length > 0 && grupo(t("Sur de Brasil (RS)", "Sul do Brasil (RS)"), br)}
      </div>
    </section>
  );
}
