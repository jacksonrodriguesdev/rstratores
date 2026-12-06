import { createServerFn } from "@tanstack/react-start";

// Admin → Crescimento: performance da empresa mês a mês (tráfego + financeiro), ao vivo do banco.
export const crescimentoFn = createServerFn({ method: "GET" }).handler(async () => {
  const { assertAdmin } = await import("./auth.server");
  await assertAdmin();
  return (await import("./crescimento.server")).crescimento();
});
