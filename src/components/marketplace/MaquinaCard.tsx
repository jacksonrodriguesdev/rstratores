import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  Heart,
  MapPin,
  Tractor,
} from "lucide-react";
import { alternarFavoritoFn, type AnuncioCard } from "@/lib/marketplace";
import { enComparar, toggleComparar, EVENTO_COMPARAR } from "@/lib/comparar";

const urlFoto = (p: string) => (p.startsWith("http") || p.startsWith("/") ? p : `/uploads/${p}`);

// Card de máquina com slider de fotos: dá pra trocar a imagem (setas/bolinhas/arrastar)
// sem entrar no anúncio. Clicar na foto (ou no corpo) abre o anúncio.
export function MaquinaCard({
  a,
  es,
  favInicial,
}: {
  a: AnuncioCard;
  es: boolean;
  favInicial?: boolean;
}) {
  const fotos = a.fotos && a.fotos.length ? a.fotos : a.foto ? [a.foto] : [];
  const [i, setI] = useState(0);
  const toqueX = useRef<number | null>(null);
  const n = fotos.length;
  const navigate = useNavigate();
  const [fav, setFav] = useState(!!favInicial);
  const [favBusy, setFavBusy] = useState(false);
  const [cmp, setCmp] = useState(false);

  useEffect(() => {
    const sync = () => setCmp(enComparar(a.id));
    sync();
    window.addEventListener(EVENTO_COMPARAR, sync);
    return () => window.removeEventListener(EVENTO_COMPARAR, sync);
  }, [a.id]);

  const onCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleComparar(a.id);
    setCmp(enComparar(a.id));
  };

  const toggleFav = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (favBusy) return;
    setFavBusy(true);
    const otimista = !fav;
    setFav(otimista);
    try {
      const r = await alternarFavoritoFn({ data: { anuncioId: a.id } });
      if ("needLogin" in r && r.needLogin) {
        setFav(false);
        navigate({ to: "/login", search: { redirect: "/marketplace" } as never });
        return;
      }
      setFav(r.favorito);
    } catch {
      setFav(!otimista);
    } finally {
      setFavBusy(false);
    }
  };

  const ir = (d: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setI((v) => (n ? (v + d + n) % n : 0));
  };

  const preco =
    a.precoConsultar || a.preco == null
      ? es
        ? "Consultar"
        : "Consultar"
      : `${a.moeda === "USD" ? "US$" : "$U"} ${a.preco.toLocaleString("es-UY")}`;

  const specs = [
    a.ano,
    a.horasKm ? `${a.horasKm.toLocaleString("es-UY")} ${a.unidadeUso ?? ""}`.trim() : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      to="/maquina/$id"
      params={{ id: String(a.id) }}
      className="group flex flex-col overflow-hidden rounded-xl border bg-white transition hover:shadow-lg"
    >
      {/* Slider */}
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
          <img
            src={urlFoto(fotos[i])}
            alt={a.titulo}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            <Tractor className="h-10 w-10" />
          </div>
        )}

        {/* badges */}
        <div className="absolute left-2 top-2 flex gap-1">
          {a.destaque && (
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-amber-900 shadow">
              {es ? "DESTACADO" : "DESTAQUE"}
            </span>
          )}
        </div>
        {/* Coração (guardar) */}
        <button
          type="button"
          onClick={toggleFav}
          disabled={favBusy}
          aria-label={
            fav
              ? es
                ? "Quitar de favoritos"
                : "Remover dos favoritos"
              : es
                ? "Guardar"
                : "Guardar"
          }
          className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow transition hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${fav ? "fill-red-500 text-red-500" : "text-slate-700"}`}
          />
        </button>
        {/* Comparar */}
        <button
          type="button"
          onClick={onCompare}
          aria-label={es ? "Comparar" : "Comparar"}
          title={es ? "Comparar" : "Comparar"}
          className={`absolute right-2 top-11 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow transition ${
            cmp ? "bg-emerald-600 text-white" : "bg-white/90 text-slate-700 hover:bg-white"
          }`}
        >
          <GitCompare className="h-4 w-4" />
        </button>
        {n > 1 && (
          <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {i + 1}/{n}
          </span>
        )}

        {/* setas (aparecem no hover) */}
        {n > 1 && (
          <>
            <button
              type="button"
              aria-label="anterior"
              onClick={(e) => ir(-1, e)}
              className="absolute left-1 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1 text-slate-700 opacity-0 shadow transition group-hover:opacity-100 hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="siguiente"
              onClick={(e) => ir(1, e)}
              className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1 text-slate-700 opacity-0 shadow transition group-hover:opacity-100 hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            {/* bolinhas */}
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
              {fotos.slice(0, 8).map((_, d) => (
                <button
                  key={d}
                  type="button"
                  aria-label={`foto ${d + 1}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setI(d);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    d === i ? "w-4 bg-white" : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 min-h-[2.3em] text-sm font-bold leading-tight text-slate-800">
          {a.titulo}
        </h3>
        {specs && <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{specs}</p>}
        <p className="mt-1 text-lg font-extrabold text-emerald-700">{preco}</p>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
          {a.empresa ? (
            <span className="flex items-center gap-1">
              @{a.empresa.handle}
              {a.empresa.verificada && <BadgeCheck className="h-3.5 w-3.5 text-sky-500" />}
            </span>
          ) : (
            <span />
          )}
          {(a.cidade || a.departamento) && (
            <span className="flex min-w-0 items-center gap-0.5">
              <MapPin className="h-3 w-3 shrink-0" />{" "}
              <span className="truncate">
                {[a.cidade, a.departamento].filter(Boolean).join(", ")}
              </span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
