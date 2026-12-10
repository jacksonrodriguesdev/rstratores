// Hook compartilhado pelos banners dinâmicos: lê a seleção (fonte/categoria/marca/SKUs) do
// data e busca os produtos (preço já calculado por país no servidor).
import { useQuery } from "@tanstack/react-query";
import { resolverProdutosBanner } from "../../lib/banners/banners";
import type { FonteProduto } from "../../lib/banners/produtos.server";
import type { DadosBanner } from "../../lib/banners/tipos";
import { num, str } from "./_util";

export function useProdutosDoBanner(data: DadosBanner) {
  const fonte = (str(data.fonte) || "ofertas") as FonteProduto;
  const categoria = str(data.categoria) || null;
  const marca = str(data.marca) || null;
  const limit = num(data.limit, 12);
  const skus = str(data.skus_texto)
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const params = { fonte, categoria, marca, skus, limit };
  return useQuery({
    queryKey: ["banner-produtos", params],
    queryFn: () => resolverProdutosBanner({ data: params }),
  });
}
