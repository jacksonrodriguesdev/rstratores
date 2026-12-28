// Páginas de SEO da linha de caminhões (espanhol): hub, por montadora, por sistema/grupo e por
// frota (modelo). Conteúdo rico em palavras-chave, com contagens reais e links internos entre as
// páginas; o CTA leva à loja já filtrada (/loja?linha=CAMINHOES&...).
import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Truck,
  MessageCircle,
  MapPin,
  Boxes,
  Factory,
  Wrench,
  BookOpen,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { whatsappContactUrl } from "@/lib/whatsapp";
import type { ResumoCamionesPublico } from "@/lib/caminhoes";
import {
  MONTADORAS_CAMION,
  GRUPOS_CAMION,
  PIEZAS_CAMION,
  LOCAIS_CAMION,
  FROTAS_CAMION,
  frotasDaMarca,
  slugMontadora,
  slugGrupo,
  urlCamion,
  type FrotaCamion,
} from "@/lib/seo-camiones";
import { ldBreadcrumb, ldItemList, ldFAQ } from "@/lib/seo-estandar";
import { SITE_URL } from "@/lib/site";
import { MANTENIMIENTO_CAMION } from "@/lib/seo-camiones-guias";
import { nomePeca } from "@/lib/pecas-es";

// FAQ por faceta (perguntas reais de comprador). Aparece na página e vira FAQPage no JSON-LD.
function faqCamion(facet: FacetCamion): { q: string; a: string }[] {
  if (facet.kind === "marca") {
    const r = facet.rotulo;
    return [
      {
        q: `¿Qué repuestos tienen para camiones ${r}?`,
        a: `En AGRO PARTS conseguís repuestos para camiones ${r}: motor, frenos, caja de cambios, diferencial, embrague, suspensión, dirección, cabina, sistema eléctrico y filtros, con código y aplicación. Si no ves la pieza, cotizá por WhatsApp y la buscamos.`,
      },
      {
        q: `¿Cómo sé si la pieza sirve en mi ${r}?`,
        a: `Mandanos el código original de la pieza, o el modelo y el año del camión, y te confirmamos la compatibilidad antes de comprar.`,
      },
      {
        q: `¿Hacen envíos de repuestos ${r} a todo Uruguay?`,
        a: `Sí. Enviamos repuestos para camión ${r} a todo Uruguay. Cotizá por WhatsApp y coordinamos el envío a tu localidad.`,
      },
    ];
  }
  if (facet.kind === "frota") {
    const n = `${facet.frota.rotuloMarca} ${facet.frota.modelo}`;
    return [
      {
        q: `¿Qué repuestos tienen para el ${n}?`,
        a: `Repuestos para el ${n}: motor, frenos, caja, embrague, suspensión, dirección, cabina y eléctrica, con código y aplicación. Si no encontrás la pieza, consultá por WhatsApp.`,
      },
      {
        q: `¿Cómo pido una pieza para mi ${n}?`,
        a: `Mandanos el código de la pieza o el número de chasis/motor del ${n} y te confirmamos la aplicación antes de enviar.`,
      },
      {
        q: `¿Envían repuestos del ${n} a todo Uruguay?`,
        a: `Sí, enviamos a todo Uruguay. Cotizá por WhatsApp y coordinamos el envío a tu localidad.`,
      },
    ];
  }
  if (facet.kind === "grupo") {
    const g = facet.es.toLowerCase();
    return [
      {
        q: `¿Tienen ${g} para camiones de todas las marcas?`,
        a: `Sí, trabajamos ${g} para camiones Mercedes-Benz, Scania, Volvo, Volkswagen, MAN, Iveco, Ford, DAF y Agrale, con código y aplicación.`,
      },
      {
        q: `¿Cómo sé cuál es la pieza correcta?`,
        a: `Pasanos la marca, el modelo y el año del camión, o el código de la pieza, y te confirmamos la compatibilidad antes de comprar.`,
      },
    ];
  }
  return [];
}

export type FacetCamion =
  | { kind: "hub" }
  | { kind: "marca"; marca: string; rotulo: string }
  | { kind: "grupo"; cat: string; es: string }
  | { kind: "frota"; frota: FrotaCamion };

const nf = (n: number) => n.toLocaleString("es-UY");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const MARCAS_TXT = "Mercedes-Benz, Scania, Volvo, Volkswagen, MAN, Iveco, Ford, DAF y Agrale";

// Cidades-polo para os links internos (as de maior interesse agrícola/industrial)
const CIDADES_POLO = [
  "montevideo",
  "canelones",
  "maldonado",
  "salto",
  "paysandu",
  "tacuarembo",
  "rivera",
  "mercedes",
  "san-jose-de-mayo",
  "colonia-del-sacramento",
  "melo",
  "durazno",
  "florida",
  "minas",
];
const cidadesTop = () =>
  CIDADES_POLO.map((s) => LOCAIS_CAMION.find((l) => l.slug === s)).filter(
    (l): l is NonNullable<typeof l> => !!l,
  );

export function PaginaCamionSEO({
  facet,
  resumo,
  destaques,
}: {
  facet: FacetCamion;
  resumo: ResumoCamionesPublico;
  // Peças reais da faceta (marca/sistema/frota). No hub, usa as do resumo (globais).
  destaques?: ResumoCamionesPublico["destaques"];
}) {
  const piezas = (destaques && destaques.length > 0 ? destaques : resumo.destaques) ?? [];
  const faq = faqCamion(facet);
  const h1 =
    facet.kind === "hub"
      ? "Repuestos para camiones en Uruguay"
      : facet.kind === "marca"
        ? `Repuestos para camiones ${facet.rotulo} en Uruguay`
        : facet.kind === "grupo"
          ? `${facet.es} para camiones en Uruguay`
          : `Repuestos ${facet.frota.rotuloMarca} ${facet.frota.modelo} en Uruguay`;

  const total =
    facet.kind === "marca"
      ? (resumo.porMarca[facet.marca] ?? 0)
      : facet.kind === "grupo"
        ? (resumo.porCategoria[facet.cat] ?? 0)
        : facet.kind === "frota"
          ? (resumo.porMarca[facet.frota.marca] ?? 0)
          : resumo.total;

  const urlLoja =
    facet.kind === "marca"
      ? urlCamion({ marca: facet.marca })
      : facet.kind === "grupo"
        ? urlCamion({ categoria: facet.cat })
        : facet.kind === "frota"
          ? urlCamion({ marca: facet.frota.marca, q: facet.frota.modelo })
          : urlCamion();

  const wa = whatsappContactUrl(
    facet.kind === "marca"
      ? `¡Hola! Quiero cotizar repuestos para camión ${facet.rotulo}.`
      : facet.kind === "grupo"
        ? `¡Hola! Quiero cotizar ${facet.es.toLowerCase()} para camión.`
        : facet.kind === "frota"
          ? `¡Hola! Quiero cotizar repuestos para ${facet.frota.rotuloMarca} ${facet.frota.modelo}.`
          : "¡Hola! Quiero cotizar repuestos para camión.",
  );

  const intro =
    facet.kind === "hub"
      ? `Más de ${nf(resumo.total)} repuestos para camiones multimarca (${MARCAS_TXT}). Motor, frenos, caja de cambios, cabina, suspensión, dirección y eléctrica — con código y aplicación. Envíos a todo Uruguay y cotización por WhatsApp.`
      : facet.kind === "marca"
        ? `${nf(total)} repuestos para camiones ${facet.rotulo} en stock: motor, frenos, caja de cambios, diferencial, embrague, suspensión, cabina y eléctrica. Con código original y aplicación por modelo. Envíos a todo Uruguay.`
        : facet.kind === "grupo"
          ? `${nf(total)} repuestos de ${facet.es.toLowerCase()} para camiones de ${MARCAS_TXT}. Con código y aplicación, listos para cotizar. Envíos a todo Uruguay.`
          : `Repuestos para ${facet.frota.rotuloMarca} ${facet.frota.modelo}: motor, frenos, caja, embrague, suspensión, cabina y eléctrica. Encontrá la pieza por código y cotizá por WhatsApp. Envíos a todo Uruguay.`;

  const frotasSec =
    facet.kind === "marca"
      ? frotasDaMarca(facet.marca)
      : facet.kind === "frota"
        ? frotasDaMarca(facet.frota.marca)
        : [];

  return (
    <div className="min-h-screen bg-[#f3f5f1]">
      <SiteHeader />
      <main>
        <section className="bg-[#06321b] text-white">
          <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
            <nav className="flex flex-wrap items-center gap-1 text-sm text-white/70">
              <Link to="/" className="hover:text-white">
                Inicio
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link to="/repuestos-camiones" className="hover:text-white">
                Repuestos de camiones
              </Link>
              {facet.kind !== "hub" && (
                <>
                  <ChevronRight className="h-3.5 w-3.5" />
                  <span className="text-white">
                    {facet.kind === "marca"
                      ? facet.rotulo
                      : facet.kind === "grupo"
                        ? facet.es
                        : `${facet.frota.rotuloMarca} ${facet.frota.modelo}`}
                  </span>
                </>
              )}
            </nav>
            <h1 className="mt-3 flex items-center gap-3 text-3xl font-extrabold md:text-5xl">
              <Truck className="h-8 w-8 shrink-0 md:h-10 md:w-10" />
              {h1}
            </h1>
            <p className="mt-4 max-w-3xl text-white/85 md:text-lg">{intro}</p>
            {total > 0 && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold">
                <Boxes className="h-4 w-4" /> {nf(total)} repuestos disponibles
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={urlLoja}
                className="inline-flex h-12 items-center rounded-full bg-white px-6 font-bold text-[#06321b]"
              >
                Ver catálogo
              </a>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-emerald-600 px-6 font-bold text-white"
              >
                <MessageCircle className="h-5 w-5" /> Cotizar por WhatsApp
              </a>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl space-y-10 px-4 py-10">
          {/* Peças reais em estoque: links diretos para /produto/<sku> (autoridade do hub → peça) */}
          {piezas.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <Boxes className="h-5 w-5 text-primary" /> Repuestos de camión en stock
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                Algunas piezas disponibles ahora. Tocá para ver el detalle, el código y cotizar.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {piezas.map((p) => (
                  <a
                    key={p.sku}
                    href={`/produto/${encodeURIComponent(p.sku)}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-black/10 transition hover:ring-primary/40"
                  >
                    <span className="line-clamp-2 font-medium text-zinc-800">
                      {nomePeca({ nome: p.nome, nome_es: p.nomeEs }, "es")}
                    </span>
                    <span className="shrink-0 font-mono text-xs text-zinc-500">{p.codigo}</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Montadoras (no hub e nas páginas de grupo) */}
          {(facet.kind === "hub" || facet.kind === "grupo") && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <Factory className="h-5 w-5 text-primary" /> Repuestos por marca de camión
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {MONTADORAS_CAMION.map((m) => {
                  const n = resumo.porMarca[m.marca] ?? 0;
                  return (
                    <Link
                      key={m.marca}
                      to="/repuestos-camiones/marca/$montadora"
                      params={{ montadora: slugMontadora(m.marca) }}
                      className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                    >
                      <span className="block font-bold text-zinc-900 group-hover:text-primary">
                        Repuestos {m.rotulo}
                      </span>
                      <span className="mt-0.5 block text-xs text-zinc-500">
                        {n > 0 ? `${nf(n)} repuestos` : "Ver catálogo"}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Grupos / sistemas (no hub e nas páginas de marca) */}
          {(facet.kind === "hub" || facet.kind === "marca") && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <Wrench className="h-5 w-5 text-primary" /> Repuestos por sistema
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {GRUPOS_CAMION.map((g) => {
                  const n = resumo.porCategoria[g.cat] ?? 0;
                  // Na página de marca, o link vai à loja já com marca + sistema; no hub, à página do grupo.
                  return facet.kind === "marca" ? (
                    <a
                      key={g.cat}
                      href={urlCamion({ marca: facet.marca, categoria: g.cat })}
                      className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                    >
                      <span className="block font-bold text-zinc-900 group-hover:text-primary">
                        {g.es}
                      </span>
                      <span className="mt-0.5 block text-xs text-zinc-500">
                        {g.es} {facet.rotulo}
                      </span>
                    </a>
                  ) : (
                    <Link
                      key={g.cat}
                      to="/repuestos-camiones/sistema/$grupo"
                      params={{ grupo: slugGrupo(g.cat) }}
                      className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                    >
                      <span className="block font-bold text-zinc-900 group-hover:text-primary">
                        {g.es}
                      </span>
                      <span className="mt-0.5 block text-xs text-zinc-500">
                        {n > 0 ? `${nf(n)} repuestos` : "Ver sistema"}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Frotas / modelos (nas páginas de marca e de frota) */}
          {frotasSec.length > 0 && (
            <section>
              <h2 className="text-xl font-extrabold text-zinc-900 md:text-2xl">
                Modelos de camión más buscados
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {frotasSec.map((f) => (
                  <Link
                    key={f.slug}
                    to="/repuestos-camiones/flota/$modelo"
                    params={{ modelo: f.slug }}
                    className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                  >
                    {f.rotuloMarca} {f.modelo}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Frotas no hub: agrupadas por marca */}
          {facet.kind === "hub" && (
            <section>
              <h2 className="text-xl font-extrabold text-zinc-900 md:text-2xl">
                Repuestos por modelo de camión
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {FROTAS_CAMION.map((f) => (
                  <Link
                    key={f.slug}
                    to="/repuestos-camiones/flota/$modelo"
                    params={{ modelo: f.slug }}
                    className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                  >
                    {f.rotuloMarca} {f.modelo}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Peças long-tail */}
          <section>
            <h2 className="text-xl font-extrabold text-zinc-900 md:text-2xl">
              Piezas de camión más buscadas
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {PIEZAS_CAMION.map((p) => (
                <a
                  key={p}
                  href={
                    facet.kind === "marca"
                      ? urlCamion({ marca: facet.marca, q: p })
                      : facet.kind === "frota"
                        ? urlCamion({ marca: facet.frota.marca, q: `${facet.frota.modelo} ${p}` })
                        : urlCamion({ q: p })
                  }
                  className="rounded-full bg-white px-4 py-2 text-sm font-medium text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                >
                  {cap(p)}
                </a>
              ))}
            </div>
          </section>

          {/* Texto SEO */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
            <h2 className="text-lg font-extrabold text-zinc-900">
              {facet.kind === "marca"
                ? `Distribuidora de repuestos ${facet.rotulo} para camión en Uruguay`
                : facet.kind === "grupo"
                  ? `${facet.es} de camión: repuestos para toda marca en Uruguay`
                  : facet.kind === "frota"
                    ? `Repuestos ${facet.frota.rotuloMarca} ${facet.frota.modelo} con código y aplicación`
                    : "Distribuidora de repuestos para camiones en Uruguay"}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              En AGRO PARTS trabajamos repuestos de línea pesada para {MARCAS_TXT}. Motor, frenos,
              caja de cambios, diferencial, eje delantero y trasero, embrague, dirección, cardán,
              suspensión, cabina, sistema eléctrico y filtros — cada pieza con su código y
              aplicación por modelo, para que cotices rápido y sin errores. Micro-exportación desde
              Chuy con 0% de arancel Mercosur y entrega a todo Uruguay.
            </p>
          </section>

          {/* Guias de manutenção (links internos: conteúdo informacional) */}
          {facet.kind !== "frota" && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
                <BookOpen className="h-5 w-5 text-primary" /> Guías de mantenimiento de camión
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {MANTENIMIENTO_CAMION.map((g) => (
                  <Link
                    key={g.slug}
                    to="/repuestos-camiones/mantenimiento/$tema"
                    params={{ tema: g.slug }}
                    className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-primary/40"
                  >
                    <span className="block font-bold text-zinc-900 group-hover:text-primary">
                      {g.titulo}
                    </span>
                  </Link>
                ))}
              </div>
              <Link
                to="/repuestos-camiones/mantenimiento"
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                Ver todas las guías <ChevronRight className="h-4 w-4" />
              </Link>
            </section>
          )}

          {/* FAQ (perguntas de comprador) — vira FAQPage no JSON-LD */}
          {faq.length > 0 && (
            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 md:p-8">
              <h2 className="text-xl font-extrabold text-zinc-900 md:text-2xl">
                Preguntas frecuentes
              </h2>
              <dl className="mt-4 space-y-4">
                {faq.map((f) => (
                  <div key={f.q} className="border-b border-zinc-100 pb-4 last:border-0 last:pb-0">
                    <dt className="font-bold text-zinc-900">{f.q}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-zinc-600">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Cidades (links internos) */}
          <section>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-zinc-900 md:text-2xl">
              <MapPin className="h-5 w-5 text-primary" /> Repuestos de camiones por ciudad
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {cidadesTop().map((l) => (
                <Link
                  key={l.slug}
                  to="/repuestos-camiones/$local"
                  params={{ local: l.slug }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-700 ring-1 ring-black/10 hover:text-primary hover:ring-primary/40"
                >
                  <MapPin className="h-4 w-4 text-primary" /> {l.nome}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

// JSON-LD para o Google (loja + oferta de catálogo + trilha + lista de itens).
export function ldCamionSEO(facet: FacetCamion, url: string, total: number) {
  const nome =
    facet.kind === "marca"
      ? `Repuestos para camiones ${facet.rotulo}`
      : facet.kind === "grupo"
        ? `${facet.es} para camiones`
        : facet.kind === "frota"
          ? `Repuestos ${facet.frota.rotuloMarca} ${facet.frota.modelo}`
          : "Repuestos para camiones multimarca";

  const hub = `${SITE_URL}/repuestos-camiones`;
  // Trilha: Inicio › Repuestos de camiones › [faceta]
  const trilha: Array<{ nome: string; url: string }> = [
    { nome: "Inicio", url: `${SITE_URL}/` },
    { nome: "Repuestos de camiones", url: hub },
  ];
  if (facet.kind === "marca") trilha.push({ nome: facet.rotulo, url });
  else if (facet.kind === "grupo") trilha.push({ nome: facet.es, url });
  else if (facet.kind === "frota")
    trilha.push({ nome: `${facet.frota.rotuloMarca} ${facet.frota.modelo}`, url });

  // ItemList dos links principais que aparecem na página (sempre páginas indexáveis reais).
  const lista: Array<{ nome: string; url: string }> =
    facet.kind === "hub"
      ? MONTADORAS_CAMION.map((m) => ({
          nome: `Repuestos ${m.rotulo}`,
          url: `${hub}/marca/${slugMontadora(m.marca)}`,
        }))
      : facet.kind === "marca"
        ? GRUPOS_CAMION.map((g) => ({
            nome: `${g.es} ${facet.rotulo}`,
            url: `${hub}/sistema/${slugGrupo(g.cat)}`,
          }))
        : facet.kind === "grupo"
          ? MONTADORAS_CAMION.map((m) => ({
              nome: `${facet.es} ${m.rotulo}`,
              url: `${hub}/marca/${slugMontadora(m.marca)}`,
            }))
          : [];

  return [
    {
      "@context": "https://schema.org",
      "@type": "Store",
      name: `AGRO PARTS — ${nome}`,
      description: `${nome} en Uruguay, con código y aplicación. Envíos a todo el país.`,
      url,
      areaServed: "Uruguay",
      ...(total > 0 && {
        makesOffer: {
          "@type": "Offer",
          itemOffered: { "@type": "Product", category: "Repuestos para camiones", name: nome },
        },
      }),
    },
    ldBreadcrumb(trilha),
    ...(lista.length > 0 ? [ldItemList(lista, nome)] : []),
    ...(() => {
      const faq = faqCamion(facet);
      return faq.length > 0 ? [ldFAQ(faq)] : [];
    })(),
  ];
}
