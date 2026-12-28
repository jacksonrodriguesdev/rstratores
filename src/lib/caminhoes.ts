// Server functions da linha de caminhões: saber se está ligada (loja) e o liga/desliga (admin).
// As peças em si saem pelo fluxo normal da loja (products.server, linha='CAMINHOES').
import { createServerFn } from "@tanstack/react-start";

const admin = async () => {
  const { assertAdmin } = await import("./auth.server");
  await assertAdmin();
};

// Público: a loja usa para mostrar/esconder o filtro "Línea: Camiones".
export const caminhoesAtivaFn = createServerFn({ method: "GET" }).handler(async () => {
  const { linhaCaminhoesAtiva } = await import("./caminhoes.server");
  return { ativa: await linhaCaminhoesAtiva() };
});

// Público: linha ligada + total de peças (páginas de SEO por cidade).
export const infoCamionesFn = createServerFn({ method: "GET" }).handler(async () => {
  const { linhaCaminhoesAtiva, contagemCaminhoes } = await import("./caminhoes.server");
  if (!(await linhaCaminhoesAtiva())) return { ativa: false, total: 0 };
  const c = await contagemCaminhoes();
  return { ativa: true, total: c.total };
});

export type DestaqueCamionPublico = {
  sku: string;
  codigo: string;
  nome: string;
  nomeEs: string | null;
  imagem: string | null;
  marca: string | null;
};
export type ResumoCamionesPublico = {
  ativa: boolean;
  total: number;
  comFoto: number;
  porMarca: Record<string, number>;
  porCategoria: Record<string, number>;
  destaques: DestaqueCamionPublico[];
};
// Público: resumo completo (total + peças por montadora e por grupo + destaques) para o hub e o SEO.
export const resumoCamionesFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<ResumoCamionesPublico> => {
    const { linhaCaminhoesAtiva, resumoCamiones } = await import("./caminhoes.server");
    if (!(await linhaCaminhoesAtiva()))
      return { ativa: false, total: 0, comFoto: 0, porMarca: {}, porCategoria: {}, destaques: [] };
    const r = await resumoCamiones();
    return { ativa: true, ...r };
  },
);

// Público: peças reais em destaque para uma faceta (montadora / grupo / modelo), com foto.
// As páginas de SEO linkam direto a /produto/<sku> (autoridade do hub → página da peça).
export const destaquesCamionesFn = createServerFn({ method: "GET" })
  .validator((d: { marca?: string; categoria?: string; q?: string; modelo?: string }) => ({
    marca: d?.marca ? String(d.marca).slice(0, 80) : undefined,
    categoria: d?.categoria ? String(d.categoria).slice(0, 80) : undefined,
    q: d?.q ? String(d.q).slice(0, 80) : undefined,
    modelo: d?.modelo ? String(d.modelo).slice(0, 80) : undefined,
  }))
  .handler(async ({ data }): Promise<DestaqueCamionPublico[]> => {
    const { linhaCaminhoesAtiva, destaquesCamiones } = await import("./caminhoes.server");
    if (!(await linhaCaminhoesAtiva())) return [];
    return destaquesCamiones({ ...data, limit: 12 });
  });

// Admin: status com contagem.
export const statusCaminhoesFn = createServerFn({ method: "GET" }).handler(async () => {
  await admin();
  const { linhaCaminhoesAtiva, contagemCaminhoes } = await import("./caminhoes.server");
  const [ativa, c] = await Promise.all([linhaCaminhoesAtiva(), contagemCaminhoes()]);
  return { ativa, ...c };
});

// Admin: liga/desliga a linha inteira.
export const ativarCaminhoesFn = createServerFn({ method: "POST" })
  .validator((d: { ativa: boolean }) => ({ ativa: !!d.ativa }))
  .handler(async ({ data }) => {
    await admin();
    const { definirLinhaCaminhoes } = await import("./caminhoes.server");
    await definirLinhaCaminhoes(data.ativa);
    return { ativa: data.ativa };
  });
