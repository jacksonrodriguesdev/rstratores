// Implementação da Central do Clima (só servidor). Localização pelo IP (base que já temos) e
// previsão da Open-Meteo (grátis, sem chave). Calcula avisos agronômicos, risco de incêndio e
// balanço hídrico. Também as temperaturas das cidades para o mapa.
import type {
  ClimaResultado,
  Aviso,
  DiaClima,
  HoraClima,
  ClimaAtual,
  ClimaLocal,
  RiscoFogo,
  BalancoHidrico,
  CidadeTemp,
  Lugar,
} from "./clima";
import { CIDADES_MAPA } from "./clima";

// Ponto padrão quando não há IP (dev/localhost): região da fronteira UY/RS (Chuí/Chuy).
const PADRAO = { lat: -33.69, lon: -53.46, cidade: "Chuy" };

type RespostaOpenMeteo = {
  current?: Record<string, number>;
  hourly?: Record<string, (number | string)[]>;
  daily?: Record<string, (number | string)[]>;
};

const n = (v: number | string | undefined | null): number =>
  typeof v === "number" ? v : Number(v) || 0;

export async function obterClima(input: { lat?: number; lon?: number }): Promise<ClimaResultado> {
  let lat = input.lat;
  let lon = input.lon;
  const preciso = typeof input.lat === "number" && typeof input.lon === "number";
  let cidade: string | null = null;
  let regiao: string | null = null;
  let pais: string | null = null;

  if (lat == null || lon == null) {
    try {
      const { getRequest } = await import("@tanstack/start-server-core");
      const { ipDaRequisicao, localizar } = await import("./rastreio.server");
      const geo = await localizar(ipDaRequisicao(getRequest()));
      if (geo.latitude != null && geo.longitude != null) {
        lat = geo.latitude;
        lon = geo.longitude;
      }
      cidade = geo.city;
      regiao = geo.region;
      pais = geo.country_code;
    } catch {
      /* sem base de localização */
    }
  }
  if (lat == null || lon == null) {
    lat = PADRAO.lat;
    lon = PADRAO.lon;
    cidade = cidade ?? PADRAO.cidade;
  }

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,cloud_cover",
    hourly:
      "temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,visibility,uv_index,soil_temperature_6cm,soil_moisture_3_to_9cm",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset,uv_index_max,et0_fao_evapotranspiration",
    timezone: "auto",
    forecast_days: "7",
    wind_speed_unit: "kmh",
  });

  // Chamada paralela para o balanço hídrico: chuva e ET0 dos últimos 31 dias.
  const paramsBal = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    daily: "precipitation_sum,et0_fao_evapotranspiration",
    timezone: "auto",
    past_days: "31",
    forecast_days: "1",
  });

  let j: RespostaOpenMeteo;
  let jb: RespostaOpenMeteo | null = null;
  try {
    const [res, resB] = await Promise.all([
      fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
        signal: AbortSignal.timeout(8000),
      }),
      fetch(`https://api.open-meteo.com/v1/forecast?${paramsBal}`, {
        signal: AbortSignal.timeout(8000),
      }).catch(() => null),
    ]);
    if (!res.ok) return { ok: false, erro: "falha_clima" };
    j = (await res.json()) as RespostaOpenMeteo;
    if (resB && resB.ok) jb = (await resB.json()) as RespostaOpenMeteo;
  } catch {
    return { ok: false, erro: "falha_clima" };
  }
  if (!j.current || !j.hourly || !j.daily) return { ok: false, erro: "falha_clima" };

  // Horas: a partir de agora, próximas 48h (o gráfico usa as primeiras 24).
  const ht = (j.hourly.time as string[]) ?? [];
  const agoraIso = String(j.current.time ?? ht[0] ?? "");
  let inicio = ht.findIndex((t) => t >= agoraIso);
  if (inicio < 0) inicio = 0;

  const atual: ClimaAtual = {
    temp: Math.round(n(j.current.temperature_2m)),
    sensacao: Math.round(n(j.current.apparent_temperature)),
    umidade: Math.round(n(j.current.relative_humidity_2m)),
    vento: Math.round(n(j.current.wind_speed_10m)),
    rajada: Math.round(n(j.current.wind_gusts_10m)),
    direcao: Math.round(n(j.current.wind_direction_10m)),
    chuva: n(j.current.precipitation),
    pressao: Math.round(n(j.current.pressure_msl)),
    visibilidade: Math.round(n(j.hourly.visibility?.[inicio]) / 1000),
    nuvens: Math.round(n(j.current.cloud_cover)),
    uv: Math.round(n(j.hourly.uv_index?.[inicio])),
    soloTemp: Math.round(n(j.hourly.soil_temperature_6cm?.[inicio])),
    soloUmidade: Math.round(n(j.hourly.soil_moisture_3_to_9cm?.[inicio]) * 100) / 100,
    codigo: n(j.current.weather_code),
    dia: n(j.current.is_day) === 1,
  };

  const horas: HoraClima[] = [];
  for (let k = inicio; k < Math.min(inicio + 48, ht.length); k++) {
    horas.push({
      hora: ht[k],
      temp: Math.round(n(j.hourly.temperature_2m?.[k])),
      chuvaProb: Math.round(n(j.hourly.precipitation_probability?.[k])),
      chuva: n(j.hourly.precipitation?.[k]),
      vento: Math.round(n(j.hourly.wind_speed_10m?.[k])),
      codigo: n(j.hourly.weather_code?.[k]),
    });
  }

  const dt = (j.daily.time as string[]) ?? [];
  const dias: DiaClima[] = dt.map((data, i) => ({
    data,
    codigo: n(j.daily!.weather_code?.[i]),
    max: Math.round(n(j.daily!.temperature_2m_max?.[i])),
    min: Math.round(n(j.daily!.temperature_2m_min?.[i])),
    chuva: Math.round(n(j.daily!.precipitation_sum?.[i]) * 10) / 10,
    chuvaProb: Math.round(n(j.daily!.precipitation_probability_max?.[i])),
    vento: Math.round(n(j.daily!.wind_speed_10m_max?.[i])),
    rajada: Math.round(n(j.daily!.wind_gusts_10m_max?.[i])),
    nascer: String(j.daily!.sunrise?.[i] ?? ""),
    por: String(j.daily!.sunset?.[i] ?? ""),
    uv: Math.round(n(j.daily!.uv_index_max?.[i])),
    et0: Math.round(n(j.daily!.et0_fao_evapotranspiration?.[i]) * 10) / 10,
  }));

  const acumulo7d = Math.round(dias.reduce((s, d) => s + d.chuva, 0) * 10) / 10;
  const balanco = calcularBalanco(jb);
  const fogo = calcularFogo(atual, balanco.diasSemChuva);
  const avisos = calcularAvisos(dias, horas, fogo);

  const local: ClimaLocal = { cidade, regiao, pais, lat, lon, preciso };
  return {
    ok: true,
    local,
    atual,
    horas,
    dias,
    avisos,
    acumulo7d,
    fogo,
    balanco: balanco.balanco,
    atualizado: new Date().toISOString(),
  };
}

// Balanço hídrico a partir dos últimos 31 dias (chuva − evapotranspiração) + dias sem chuva.
function calcularBalanco(jb: RespostaOpenMeteo | null): {
  balanco: BalancoHidrico;
  diasSemChuva: number;
} {
  const vazio: BalancoHidrico = { chuva10d: 0, chuva30d: 0, et10d: 0, saldo10d: 0 };
  if (!jb?.daily?.precipitation_sum) return { balanco: vazio, diasSemChuva: 0 };
  const P = (jb.daily.precipitation_sum as number[]).map((v) => n(v));
  const E = ((jb.daily.et0_fao_evapotranspiration as number[]) ?? []).map((v) => n(v));
  const hoje = P.length - 1; // forecast_days=1 → hoje é o último
  const somar = (arr: number[], de: number, ate: number) => {
    let s = 0;
    for (let i = Math.max(0, de); i < ate && i < arr.length; i++) s += arr[i];
    return s;
  };
  const chuva10d = Math.round(somar(P, hoje - 10, hoje) * 10) / 10;
  const chuva30d = Math.round(somar(P, hoje - 30, hoje) * 10) / 10;
  const et10d = Math.round(somar(E, hoje - 10, hoje) * 10) / 10;
  // Dias consecutivos sem chuva (< 1 mm) terminando ontem.
  let diasSemChuva = 0;
  for (let i = hoje - 1; i >= 0; i--) {
    if (P[i] < 1) diasSemChuva++;
    else break;
  }
  return {
    balanco: { chuva10d, chuva30d, et10d, saldo10d: Math.round((chuva10d - et10d) * 10) / 10 },
    diasSemChuva,
  };
}

// Índice de risco de incêndio (0–100) por temperatura, umidade, vento e dias secos.
function calcularFogo(atual: ClimaAtual, diasSemChuva: number): RiscoFogo {
  const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
  const umidadeScore = clamp(((60 - atual.umidade) / 60) * 40, 0, 40);
  const tempScore = clamp(((atual.temp - 20) / 20) * 25, 0, 25);
  const ventoScore = clamp((atual.vento / 40) * 15, 0, 15);
  const secaScore = clamp((diasSemChuva / 15) * 20, 0, 20);
  const indice = Math.round(clamp(umidadeScore + tempScore + ventoScore + secaScore, 0, 100));
  const nivel = indice < 25 ? "baixo" : indice < 50 ? "moderado" : indice < 75 ? "alto" : "extremo";
  return { indice, nivel, diasSemChuva };
}

// Avisos agronômicos: geada, chuva forte, vento, calor, tormenta, incêndio, janela de pulverização
// e estiagem. Um por tipo (o mais próximo), para não poluir.
function calcularAvisos(dias: DiaClima[], horas: HoraClima[], fogo: RiscoFogo): Aviso[] {
  const avisos: Aviso[] = [];
  const proximos = dias.slice(0, 5);

  const geada = proximos.find((d) => d.min <= 3);
  if (geada)
    avisos.push({
      tipo: "geada",
      nivel: geada.min <= 0 ? "perigo" : "alerta",
      dia: geada.data,
      valor: geada.min,
    });

  const tormenta = proximos.find((d) => d.codigo >= 95);
  if (tormenta)
    avisos.push({
      tipo: "tormenta",
      nivel: tormenta.codigo >= 96 ? "perigo" : "alerta",
      dia: tormenta.data,
    });

  const forte = proximos.find((d) => d.chuva >= 20);
  if (forte)
    avisos.push({
      tipo: "chuva_forte",
      nivel: forte.chuva >= 40 ? "perigo" : "alerta",
      dia: forte.data,
      valor: forte.chuva,
    });

  const vento = proximos.find((d) => d.rajada >= 45 || d.vento >= 30);
  if (vento)
    avisos.push({
      tipo: "vento",
      nivel: (vento.rajada || vento.vento) >= 60 ? "perigo" : "alerta",
      dia: vento.data,
      valor: Math.max(vento.rajada, vento.vento),
    });

  const calor = proximos.find((d) => d.max >= 34);
  if (calor)
    avisos.push({
      tipo: "calor",
      nivel: calor.max >= 38 ? "perigo" : "alerta",
      dia: calor.data,
      valor: calor.max,
    });

  if (fogo.nivel === "alto" || fogo.nivel === "extremo")
    avisos.push({
      tipo: "incendio",
      nivel: fogo.nivel === "extremo" ? "perigo" : "alerta",
      valor: fogo.indice,
    });

  // Estiagem: pouca chuva acumulada nos próximos 7 dias.
  const soma7 = dias.reduce((s, d) => s + d.chuva, 0);
  if (dias.length >= 6 && soma7 < 2)
    avisos.push({ tipo: "sem_chuva", nivel: "info", valor: Math.round(soma7 * 10) / 10 });

  // Janela boa de pulverização: hora diurna com vento 3–15 km/h, sem chuva e baixa probabilidade.
  const janela = horas.find((h) => {
    const hora = new Date(h.hora).getHours();
    return (
      hora >= 7 && hora <= 19 && h.vento >= 3 && h.vento <= 15 && h.chuva === 0 && h.chuvaProb < 25
    );
  });
  if (janela) avisos.unshift({ tipo: "janela_pulverizacao", nivel: "info", dia: janela.hora });

  return avisos;
}

// Busca cidades/localidades pelo nome (geocoding Open-Meteo, grátis e sem chave).
type RespostaGeo = {
  results?: Array<{
    name: string;
    admin1?: string;
    country?: string;
    country_code?: string;
    latitude: number;
    longitude: number;
  }>;
};

export async function buscarLugar(q: string, lang: string): Promise<Lugar[]> {
  const termo = q.trim();
  if (termo.length < 2) return [];
  const params = new URLSearchParams({
    name: termo,
    count: "8",
    language: lang === "es" ? "es" : "pt",
    format: "json",
  });
  const chave = `lugar|${lang}|${termo.toLowerCase()}`;
  const { emCache } = await import("./cache.server");
  return emCache(chave, 60 * 60_000, async () => {
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, {
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) return [];
      const j = (await res.json()) as RespostaGeo;
      return (j.results ?? []).map((r) => ({
        nome: r.name,
        regiao: r.admin1 ?? null,
        pais: r.country_code ?? r.country ?? null,
        lat: r.latitude,
        lon: r.longitude,
      }));
    } catch {
      return [];
    }
  });
}

// Clima de uma cidade do pSEO (por slug), com cache em memória (stale-while-revalidate).
export async function climaCidade(slug: string): Promise<ClimaResultado> {
  const { cidadePorSlug } = await import("./clima-cidades");
  const c = cidadePorSlug(slug);
  if (!c) return { ok: false, erro: "cidade_desconhecida" };
  const { emCache } = await import("./cache.server");
  return emCache(`clima-cidade|${slug}`, 20 * 60_000, () => obterClima({ lat: c.lat, lon: c.lon }));
}

// Temperatura atual de cada cidade do mapa, numa única chamada multi-ponto da Open-Meteo.
export async function temperaturasCidades(): Promise<CidadeTemp[]> {
  const params = new URLSearchParams({
    latitude: CIDADES_MAPA.map((c) => c.lat).join(","),
    longitude: CIDADES_MAPA.map((c) => c.lon).join(","),
    current: "temperature_2m,weather_code",
    timezone: "auto",
  });
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const j = (await res.json()) as RespostaOpenMeteo | RespostaOpenMeteo[];
    const arr = Array.isArray(j) ? j : [j];
    return CIDADES_MAPA.map((c, i) => ({
      nome: c.nome,
      lat: c.lat,
      lon: c.lon,
      pais: c.pais,
      temp: Math.round(n(arr[i]?.current?.temperature_2m)),
      codigo: n(arr[i]?.current?.weather_code),
    })).filter((_, i) => arr[i]?.current != null);
  } catch {
    return [];
  }
}
