// Server function pública do resumo John Deere (total + peças por categoria) para o hub e as
// páginas de SEO de tratores John Deere.
import { createServerFn } from "@tanstack/react-start";

export type ResumoJohnDeerePublico = {
  total: number;
  comFoto: number;
  porCategoria: Record<string, number>;
};

export const resumoJohnDeereFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<ResumoJohnDeerePublico> => {
    const { resumoJohnDeere } = await import("./john-deere.server");
    return await resumoJohnDeere();
  },
);
