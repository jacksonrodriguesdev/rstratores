// Central do Clima para o agricultor (dados Open-Meteo, grátis e sem chave). Puro + fronteira
// cliente↔servidor. A implementação (IP, fetch, avisos) fica em clima.server.ts.
import { createServerFn } from "@tanstack/react-start";

export type GrupoClima =
  "limpo" | "nuvem" | "nevoa" | "garoa" | "chuva" | "pancada" | "neve" | "trovoada";

export type CodigoInfo = { es: string; pt: string; grupo: GrupoClima };

// Códigos WMO (weather_code) → descrição es/pt + grupo (p/ escolher o ícone).
export const WMO: Record<number, CodigoInfo> = {
  0: { es: "Despejado", pt: "Céu limpo", grupo: "limpo" },
  1: { es: "Mayormente despejado", pt: "Predomínio de sol", grupo: "limpo" },
  2: { es: "Parcialmente nublado", pt: "Parcialmente nublado", grupo: "nuvem" },
  3: { es: "Nublado", pt: "Nublado", grupo: "nuvem" },
  45: { es: "Niebla", pt: "Névoa", grupo: "nevoa" },
  48: { es: "Niebla con escarcha", pt: "Névoa com geada", grupo: "nevoa" },
  51: { es: "Llovizna ligera", pt: "Garoa fraca", grupo: "garoa" },
  53: { es: "Llovizna", pt: "Garoa", grupo: "garoa" },
  55: { es: "Llovizna intensa", pt: "Garoa intensa", grupo: "garoa" },
  56: { es: "Llovizna helada", pt: "Garoa congelante", grupo: "garoa" },
  57: { es: "Llovizna helada intensa", pt: "Garoa congelante forte", grupo: "garoa" },
  61: { es: "Lluvia ligera", pt: "Chuva fraca", grupo: "chuva" },
  63: { es: "Lluvia", pt: "Chuva", grupo: "chuva" },
  65: { es: "Lluvia intensa", pt: "Chuva forte", grupo: "chuva" },
  66: { es: "Lluvia helada", pt: "Chuva congelante", grupo: "chuva" },
  67: { es: "Lluvia helada intensa", pt: "Chuva congelante forte", grupo: "chuva" },
  71: { es: "Nieve ligera", pt: "Neve fraca", grupo: "neve" },
  73: { es: "Nieve", pt: "Neve", grupo: "neve" },
  75: { es: "Nieve intensa", pt: "Neve forte", grupo: "neve" },
  77: { es: "Granos de nieve", pt: "Grãos de neve", grupo: "neve" },
  80: { es: "Chaparrones ligeros", pt: "Pancadas fracas", grupo: "pancada" },
  81: { es: "Chaparrones", pt: "Pancadas de chuva", grupo: "pancada" },
  82: { es: "Chaparrones fuertes", pt: "Pancadas fortes", grupo: "pancada" },
  85: { es: "Chaparrones de nieve", pt: "Pancadas de neve", grupo: "neve" },
  86: { es: "Chaparrones de nieve fuertes", pt: "Pancadas de neve fortes", grupo: "neve" },
  95: { es: "Tormenta", pt: "Trovoada", grupo: "trovoada" },
  96: { es: "Tormenta con granizo", pt: "Trovoada com granizo", grupo: "trovoada" },
  99: { es: "Tormenta con granizo fuerte", pt: "Trovoada com granizo forte", grupo: "trovoada" },
};

export const descreverCodigo = (code: number): CodigoInfo => WMO[code] ?? WMO[0];

// Avisos agronômicos derivados (o diferencial da página).
export type TipoAviso =
  | "geada"
  | "chuva_forte"
  | "vento"
  | "calor"
  | "janela_pulverizacao"
  | "sem_chuva"
  | "incendio"
  | "tormenta";
export type NivelAviso = "info" | "alerta" | "perigo";
export type Aviso = {
  tipo: TipoAviso;
  nivel: NivelAviso;
  dia?: string; // ISO (data ou data-hora) do evento
  periodo?: string; // ex.: "09:00–14:00"
  valor?: number; // nº relevante (mm, km/h, °C)
};

export type HoraClima = {
  hora: string;
  temp: number;
  chuvaProb: number;
  chuva: number;
  vento: number;
  codigo: number;
};

export type DiaClima = {
  data: string;
  codigo: number;
  max: number;
  min: number;
  chuva: number;
  chuvaProb: number;
  vento: number;
  rajada: number;
  nascer: string;
  por: string;
  uv: number;
  et0: number;
};

export type ClimaAtual = {
  temp: number;
  sensacao: number;
  umidade: number;
  vento: number;
  rajada: number;
  direcao: number;
  chuva: number;
  pressao: number; // hPa (nível do mar)
  visibilidade: number; // km
  nuvens: number; // % de nebulosidade
  uv: number; // índice UV atual
  soloTemp: number; // °C a ~6 cm
  soloUmidade: number; // m³/m³ (0 a ~0,5)
  codigo: number;
  dia: boolean;
};

// Risco de incêndio/queima derivado (temp, umidade, vento, dias secos).
export type RiscoFogo = {
  indice: number; // 0 a 100
  nivel: "baixo" | "moderado" | "alto" | "extremo";
  diasSemChuva: number;
};

// Balanço hídrico simples: chuva acumulada vs. evapotranspiração.
export type BalancoHidrico = {
  chuva10d: number;
  chuva30d: number;
  et10d: number;
  saldo10d: number; // chuva10d - et10d (déficit se negativo)
};

// Temperatura atual de uma cidade (para o mapa de cidades).
export type CidadeTemp = {
  nome: string;
  lat: number;
  lon: number;
  temp: number;
  codigo: number;
  pais: "UY" | "BR";
};

export type ClimaLocal = {
  cidade: string | null;
  regiao: string | null;
  pais: string | null;
  lat: number;
  lon: number;
  preciso: boolean;
};

export type ClimaOk = {
  ok: true;
  local: ClimaLocal;
  atual: ClimaAtual;
  horas: HoraClima[];
  dias: DiaClima[];
  avisos: Aviso[];
  acumulo7d: number;
  fogo: RiscoFogo;
  balanco: BalancoHidrico;
  atualizado: string;
};
export type ClimaResultado = ClimaOk | { ok: false; erro: string };

// Direção do vento (graus) → rosa dos ventos abreviada.
export const rosaDosVentos = (graus: number): string => {
  const dirs = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  return dirs[Math.round(graus / 45) % 8];
};

export const obterClima = createServerFn({ method: "GET" })
  .validator((d: { lat?: number; lon?: number } | undefined) => d ?? {})
  .handler(async ({ data }): Promise<ClimaResultado> => {
    return await (await import("./clima.server")).obterClima(data);
  });

// Resultado da busca de um lugar (geocoding), para o cliente escolher a localização.
export type Lugar = {
  nome: string;
  regiao: string | null;
  pais: string | null;
  lat: number;
  lon: number;
};

// Busca cidades/localidades pelo nome (geocoding Open-Meteo) para a barra de localização.
export const buscarLugar = createServerFn({ method: "GET" })
  .validator((d: { q: string; lang?: string }) => ({
    q: String(d?.q ?? "").slice(0, 80),
    lang: d?.lang === "es" ? "es" : "pt",
  }))
  .handler(async ({ data }): Promise<Lugar[]> => {
    return await (await import("./clima.server")).buscarLugar(data.q, data.lang);
  });

// Cidades do mapa: principais do Uruguai + Sul do Brasil (RS). nome, lat, lon, país.
export const CIDADES_MAPA: { nome: string; lat: number; lon: number; pais: "UY" | "BR" }[] = [
  { nome: "Montevideo", lat: -34.9, lon: -56.19, pais: "UY" },
  { nome: "Salto", lat: -31.38, lon: -57.96, pais: "UY" },
  { nome: "Paysandú", lat: -32.32, lon: -58.08, pais: "UY" },
  { nome: "Rivera", lat: -30.9, lon: -55.55, pais: "UY" },
  { nome: "Tacuarembó", lat: -31.71, lon: -55.98, pais: "UY" },
  { nome: "Artigas", lat: -30.4, lon: -56.47, pais: "UY" },
  { nome: "Melo", lat: -32.37, lon: -54.18, pais: "UY" },
  { nome: "Durazno", lat: -33.38, lon: -56.52, pais: "UY" },
  { nome: "Mercedes", lat: -33.25, lon: -58.03, pais: "UY" },
  { nome: "Rocha", lat: -34.48, lon: -54.33, pais: "UY" },
  { nome: "Maldonado", lat: -34.9, lon: -54.96, pais: "UY" },
  { nome: "Colonia", lat: -34.46, lon: -57.84, pais: "UY" },
  { nome: "Treinta y Tres", lat: -33.23, lon: -54.38, pais: "UY" },
  { nome: "Young", lat: -32.69, lon: -57.63, pais: "UY" },
  { nome: "Chuy", lat: -33.69, lon: -53.46, pais: "UY" },
  { nome: "Porto Alegre", lat: -30.03, lon: -51.23, pais: "BR" },
  { nome: "Pelotas", lat: -31.77, lon: -52.34, pais: "BR" },
  { nome: "Bagé", lat: -31.33, lon: -54.11, pais: "BR" },
  { nome: "Santa Maria", lat: -29.68, lon: -53.81, pais: "BR" },
  { nome: "Uruguaiana", lat: -29.76, lon: -57.09, pais: "BR" },
  { nome: "Santana do Livramento", lat: -30.89, lon: -55.53, pais: "BR" },
  { nome: "Passo Fundo", lat: -28.26, lon: -52.41, pais: "BR" },
];

export const temperaturasCidades = createServerFn({ method: "GET" }).handler(
  async (): Promise<CidadeTemp[]> => {
    return await (await import("./clima.server")).temperaturasCidades();
  },
);

// Clima de uma cidade do pSEO (por slug), com cache no servidor.
export const climaCidade = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => ({ slug: String(d?.slug ?? "").slice(0, 60) }))
  .handler(async ({ data }): Promise<ClimaResultado> => {
    return await (await import("./clima.server")).climaCidade(data.slug);
  });
