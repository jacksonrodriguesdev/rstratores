# CMS de Banners / Páginas (port do Repuestos Avenida)

Porte do sistema de banners/páginas do Repuestos Avenida (Laravel/Inertia/Vue) para o
AgroParts (TanStack Start / React / Prisma / MySQL). Mesma arquitetura e lógica,
reescritas na nossa stack, com duas adições próprias do AgroParts:

- **Bilíngue** (es Uruguai / pt Brasil): cada texto tem versão es e pt.
- **País** por banner: `ambos | UY | BR`. O site mostra os de `ambos` + os do país atual.

Substitui e aposenta as 3 telas atuais (confusas e sobrepostas): `/admin/banners`
(`site_banners`), `/admin/construtor` e `/admin/homepage` (ambas em `homepage_blocks`).

## Modelo de dados (Prisma)

- **`banner_templates`** — catálogo de tipos de bloco. `key` (único), `name`, `config`
  (JSON: `category`, `description`, `groups[] → fields[]{key,type,label,default,...}`).
  Fonte da verdade do schema em `src/lib/banners/templates.ts` (seed do catálogo).
- **`banners`** — instância de um template numa página.
  - `banner_template_id` (FK), `internal_title`, `page` (home | shop | product | ...),
    `pais` (ambos | UY | BR), `position`, `data` (JSON preenchido, bilíngue),
    `status` (draft | published), `published_at`, `parent_banner_id` (versões).

Páginas (como no Avenida + nossas): `home`, `shop` (loja), `product` (produto),
`product_after_reviews`, `category` (categorias), `brand` (marcas).

## Lógica central (espelha o Avenida)

- **Publicado** = `status='published'` e `published_at <= now()`.
- **Composição por página**: lista `banners` da página, ordenados por `position`, só
  publicados, filtrados por país/idioma do visitante; `product` e `product_after_reviews`
  compartilham regras.
- **Conteúdo automático**: alguns templates (categorias, marcas, slider de produtos…)
  preenchem o conteúdo sozinhos a partir do catálogo — ver `AutomaticBannerCompositionService`
  do Avenida (porte na Fase 2/3).
- **Versões**: ao editar um banner com impressões, cria versão nova (`parent_banner_id`).

## Campos dinâmicos (tipos)

`text`, `textarea`, `url`/`link`, `image`, `palette`/`cor`, `bool`, `select`, `number`,
`lista` (repetível). Todo campo de texto é bilíngue (`valor` + `valor_pt`). O admin monta
o formulário sozinho a partir do `config` do template (grupos → campos).

## Fases

1. **Fundação** — schema Prisma (`banner_templates`, `banners`), camada de dados
   (`src/lib/banners/*.server.ts`), este documento. ✅ em andamento.
2. **Render público** — resolver composição por página, filtro idioma/país/publicado,
   e o despachante `BannersDisplay` (key do template → componente React).
3. **Catálogo + componentes** — portar os ~30 templates e seus componentes de render
   (Vue → React), bilíngues.
4. **Admin: montador unificado** — index por página, criar/editar com formulário por
   template, paleta de cores, upload de imagem, reordenar, prévia, rascunho/publicar.
5. **Migração + aposentar** — migrar `site_banners` e `homepage_blocks` para o novo
   modelo; remover `/admin/homepage`, `/admin/construtor` e `/admin/banners` antigos.
6. **Analytics** — impressões por banner e visualizações por página (agg diário).

## Aplicar schema

Local: parar o dev server (Windows trava o Prisma) e `npx prisma db push`. Produção:
`npx prisma db push` com o `DATABASE_URL` de produção (ver `docs/DEPLOY_HOSTINGER.md`).
Tabelas novas são aditivas — não tocam dados existentes.
