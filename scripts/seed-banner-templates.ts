// Grava o catálogo (src/lib/banners/templates.ts) na tabela banner_templates.
// Rodar: node --env-file=.env --import tsx scripts/seed-banner-templates.ts
// Produção: idem, com o .env de produção. Idempotente (upsert por key).
import { PrismaClient } from "@prisma/client";
import { CATALOGO } from "../src/lib/banners/templates";

const prisma = new PrismaClient();

async function main() {
  for (const t of CATALOGO) {
    await prisma.banner_templates.upsert({
      where: { key: t.key },
      create: { name: t.name, key: t.key, config: JSON.stringify(t.config) },
      update: { name: t.name, config: JSON.stringify(t.config) },
    });
    console.log("✓", t.key);
  }
  const n = await prisma.banner_templates.count();
  console.log(`\nbanner_templates no banco: ${n}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
