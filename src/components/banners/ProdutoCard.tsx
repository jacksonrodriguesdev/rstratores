// Card de produto autossuficiente para os banners dinâmicos (não depende de contextos do
// site, então funciona também na prévia do admin). Preço já vem calculado por país.
import type { BannerProduto } from "../../lib/banners/produtos.server";
import type { Idioma } from "../../lib/banners/tipos";
import { precoDoPais, fmtUYU, fmtBRL } from "../../lib/precos";
import { linkBanner } from "./_util";

export function ProdutoCard({ p, idioma }: { p: BannerProduto; idioma: Idioma }) {
  const nome = idioma === "pt" ? p.nome : p.nome_es || p.nome;
  const href = linkBanner(`/produto/${p.sku}`, idioma) ?? "#";
  const pr = precoDoPais(p.preco, idioma);
  const fmt = idioma === "pt" ? fmtBRL : fmtUYU;
  const atual = idioma === "pt" ? pr?.brl : pr?.uyu;
  const de = idioma === "pt" ? pr?.deBrl : pr?.deUyu;

  return (
    <a
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-xl"
    >
      <div className="relative aspect-square overflow-hidden bg-white p-3">
        {p.imagem ? (
          <img
            src={p.imagem}
            alt={nome}
            className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-zinc-300">
            sem foto
          </div>
        )}
        {pr?.desconto ? (
          <span className="absolute left-2 top-2 rounded bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
            -{pr.desconto}%{pr.selo ? ` ${pr.selo}` : ""}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-zinc-100 p-3">
        <div className="flex items-center justify-between gap-1">
          <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-500">
            Cód. {p.codigo}
          </span>
          {p.marca ? (
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary/90">
              {p.marca}
            </span>
          ) : null}
        </div>
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-zinc-800 group-hover:text-primary">
          {nome}
        </h3>
        <div className="mt-auto pt-1">
          {atual ? (
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-black text-primary">{fmt(atual)}</span>
              {de && de > atual ? (
                <span className="text-xs text-zinc-400 line-through">{fmt(de)}</span>
              ) : null}
            </div>
          ) : (
            <span className="text-sm font-semibold text-zinc-500">
              {idioma === "pt" ? "Consultar preço" : "Consultar precio"}
            </span>
          )}
        </div>
      </div>
    </a>
  );
}
