# Padrão Comercial de SEO — AGRO PARTS (agropartsuy.com)

Documento-guia para todo o SEO do site (páginas de marca, linha, modelo, componente,
manutenção e cidade). Objetivo: **vencer o long-tail que o MercadoLibre não cobre** e transformar
busca orgânica em cotações por WhatsApp. Mercado-alvo: Uruguai (espanhol). Data: 2026-12-09.

---

## 1. Resumo executivo

- **Quem compra:** produtores e oficinas no Uruguai buscam em espanhol por `repuestos [marca] [modelo]`,
  `[tipo de peça] [marca]` e `repuestos agrícolas`. A decisão é por **código original + compatibilidade**.
- **Concorrência:** MercadoLibre Uruguay domina o genérico (páginas por marca e por tipo), além de
  Bianchi (Montevideo) e Agrofy. Eles **não** têm páginas por modelo de trator, por componente nem
  guias de manutenção. **É aí que ganhamos.**
- **Marcas que mais importam no Uruguai:** Massey Ferguson e John Deere (as duas maiores), seguidas de
  New Holland, Case IH, Valtra, Kubota, Ford e Agrale. (Participação regional JD ~35–41% em
  Argentina/Paraguai; no Uruguai MF e JD lideram a oferta publicada.)
- **Estratégia:** sistema pSEO em "hub-and-spoke" por marca (igual ao de John Deere já no ar), com
  conteúdo **único por página** (contagens reais + especificação) para não cair em página fina.
- **Métrica que vale:** cotações/WhatsApp e vendas, não só cliques. Relatório mensal no Search Console
  ligado às conversões.

---

## 2. Pesquisa de mercado (Uruguai)

| Item                               | Achado                                                | Fonte                           |
| ---------------------------------- | ----------------------------------------------------- | ------------------------------- |
| Distribuidor oficial JD            | Interagrovial S.A.                                    | artigo comercial setorial       |
| Distribuidor NH + Massey           | Corporación de Maquinaria                             | idem                            |
| Oferta publicada (MercadoLibre UY) | Massey 18 · John Deere 15 · Kubota 10 · New Holland 7 | MercadoLibre UY                 |
| Participação regional JD           | ~41% Paraguai (abr/2025), 35,7% Argentina (jan/2026)  | ValorAgrícola / Bichos de Campo |
| Concorrentes orgânicos             | MercadoLibre UY, Bianchi, Agrofy                      | SERP                            |

**Leitura:** Massey Ferguson e John Deere são prioridade máxima; Kubota tem presença relevante
(arroz/leite). O concorrente a bater no orgânico é o MercadoLibre, e a vantagem é **profundidade**
(modelo, componente, manutenção) + código original + exportação a todo o país.

> Dado que falta e vale buscar quando houver acesso: volume de busca real por termo (Google Keyword
> Planner / Trends, segmentado Uruguai) e patenteamento de tratores por marca (associação de
> concessionários / MTOP). Este documento usa padrões de intenção observados na SERP, não volumes.

---

## 3. Taxonomia de palavras-chave

Três intenções, cada uma com seu tipo de página:

| Intenção                       | Exemplos de busca                                                                           | Página que responde               |
| ------------------------------ | ------------------------------------------------------------------------------------------- | --------------------------------- |
| **Transacional** (comprar)     | `repuestos john deere precio`, `comprar filtro tractor uruguay`, `repuesto original massey` | Hub de marca, componente, loja    |
| **Comercial** (avaliar/modelo) | `repuestos john deere 6125j`, `repuestos para tractor 8r`                                   | Página de modelo, página de série |
| **Informacional** (manutenção) | `cada cuánto cambiar filtro tractor john deere`, `mantenimiento tractor`                    | Artigos de manutenção             |

### Fórmulas de keyword (gerar sempre nesta ordem)

```
repuestos [marca] en uruguay
repuestos [marca] [modelo]
repuestos para tractor [marca]
[tipo de pieza] [marca]            → filtro / junta / bomba / embrague / alternador...
[componente] [marca]               → motor / transmisión / hidráulica...
repuestos [marca] [ciudad]
```

### Modificadores de intenção (anexar ao long-tail)

`precio`, `comprar`, `original`, `dónde comprar`, `oferta`, `usado`, `compatible`, `código`,
`envío a [ciudad]`, `cotización`.

### Tipos de peça mais buscados (long-tail transacional)

kit de junta de motor · bomba hidráulica · filtro de aceite · filtro de combustible · disco de
embrague · retén de cigüeñal · bomba de agua · turbo · pistón y camisa · corona y piñón · cardán ·
alternador · arranque · faro · asiento · barra de tiro.

### Modificador local (todo Uruguai)

Cidades-polo: Montevideo, Canelones, San José, Colonia, Mercedes, Fray Bentos, Paysandú, Salto,
Young, Durazno, Florida, Tacuarembó, Melo, Treinta y Tres (19 departamentos no texto).

---

## 4. Padrão comercial de página

Templates fixos (ES). `{n}` = contagem real do banco. Título ≤ ~60 caracteres antes do ` | AGRO PARTS`.

| Tipo de página   | H1                                        | Title                                                        | Meta description                                                                                                                              |
| ---------------- | ----------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Hub de marca** | `Repuestos [Marca] en Uruguay`            | `Repuestos [Marca] en Uruguay — toda la línea \| AGRO PARTS` | `Más de {n} repuestos [Marca] con código original: motor, transmisión, hidráulica, frenos, filtros. Series y modelos. Envíos a todo Uruguay.` |
| **Série/linha**  | `Repuestos [Marca] [Serie] en Uruguay`    | `Repuestos [Marca] [Serie] en Uruguay \| AGRO PARTS`         | resumo da série + componentes + "Envíos a todo Uruguay".                                                                                      |
| **Modelo**       | `Repuestos [Marca] [Modelo] en Uruguay`   | `Repuestos [Marca] [Modelo] en Uruguay \| AGRO PARTS`        | `Repuestos para [Marca] [Modelo] ([hp]): motor, transmisión, hidráulica, frenos, filtros con código original. Cotizá por WhatsApp.`           |
| **Componente**   | `[Componente] [Marca] en Uruguay`         | `[Componente] [Marca] en Uruguay \| AGRO PARTS`              | `{n} repuestos de [componente] [Marca] con código original. Envíos a todo Uruguay.`                                                           |
| **Manutenção**   | título do artigo                          | `[Título] \| AGRO PARTS`                                     | resumo do artigo (informacional).                                                                                                             |
| **Cidade**       | `Repuestos [Marca/agrícolas] en [Ciudad]` | idem                                                         | foco local + envio em até 4 dias.                                                                                                             |

### Regra de ouro (anti-página-fina)

Cada página **precisa** de pelo menos um dado próprio além do template: **contagem real**,
especificação (hp, motor, anos), lista de componentes com números, ou conteúdo de manutenção.
Nunca publicar página cujo corpo seja só o template com a marca trocada.

### CTA padrão (toda página comercial)

1. `Ver catálogo` → `/loja?marca=[Marca]&...` 2. `Cotizar por WhatsApp` (mensagem pré-preenchida com
   a marca/modelo). Peças long-tail e cidades como chips de link interno.

---

## 5. Linking interno (hub-and-spoke) + schema

- **Hub da marca** liga a: séries, componentes, modelos, manutenção, cidades.
- **Spokes** (série/modelo/componente/manutenção) ligam de volta ao hub e entre si (modelo → série →
  outros modelos; componente ↔ componente).
- **Sitewide:** rodapé com linha da marca (hub + 2 séries + 2 componentes + manutenção) em todas as
  páginas; banner na página de marca genérica `/repuestos/[marca]` → hub profundo.
- **Sitemap:** todas as URLs do sistema entram no `sitemap.server.ts`.
- **JSON-LD:** `Store` (com `brand`) + `Offer` nas páginas comerciais; `Article` nas de manutenção;
  `BreadcrumbList` sempre.

---

## 6. Checklist de QA (antes de subir qualquer lote)

- [ ] Nenhum title duplicado; nenhum meta duplicado; um H1 por página.
- [ ] Cada página tem dado próprio (contagem/spec/conteúdo), não só template.
- [ ] Canonical correto e único por URL.
- [ ] Todas as URLs no sitemap; `robots` não bloqueia.
- [ ] Links internos do hub e de volta funcionando (sem 404).
- [ ] `tsc` 0 erros, `eslint` 0 erros, páginas respondem 200 no SSR.
- [ ] CTA WhatsApp com mensagem pré-preenchida correta.

---

## 7. KPIs e relatório mensal

Fonte: Google Search Console (visibilidade) + conversões do site (WhatsApp/cotização).

**Estrutura do relatório (mensal, comparando com o mês anterior):**

1. Resumo executivo (3 linhas).
2. Visibilidade orgânica: cliques, impressões, CTR, posição média.
3. Consultas top + distribuição por posição (top 3 / top 10).
4. Branded vs não-branded (marca "AGRO PARTS" vs genéricas).
5. Páginas que mais crescem/caem (por diretório: `/repuestos-john-deere/*` etc.).
6. Conversões: cliques no WhatsApp / cotizações originadas de orgânico.
7. Ações do mês (próximos lotes, correções).

Ligar SEO a receita, não só a cliques: o KPI final é **cotização/venda**, não impressão.

---

## 8. Roadmap de hubs por marca (ordem de prioridade)

Mesmo padrão do hub John Deere já no ar (`/repuestos-john-deere/*`).

| Prioridade | Marca               | Por quê                          | Namespace sugerido             |
| ---------- | ------------------- | -------------------------------- | ------------------------------ |
| ✅ Feito   | John Deere          | 11.417 peças; líder              | `/repuestos-john-deere/*`      |
| 1          | **Massey Ferguson** | maior oferta publicada no UY     | `/repuestos-massey-ferguson/*` |
| 2          | **New Holland**     | top 4, + Ford NH                 | `/repuestos-new-holland/*`     |
| 3          | **Valtra / Valmet** | forte no leite/arroz             | `/repuestos-valtra/*`          |
| 4          | **Case IH**         | grãos                            | `/repuestos-case-ih/*`         |
| 5          | Kubota              | arroz/leite (confirmar catálogo) | `/repuestos-kubota/*`          |
| 6          | Ford / Agrale       | clássicos                        | reforçar páginas existentes    |

Cada hub precisa de: contagem real da marca no banco (tabela `agricolas`), lista curada de séries e
modelos (pesquisa web por marca), componentes mapeados às categorias reais e 3–5 artigos de
manutenção específicos da marca.

> Implementação: ver o módulo reutilizável `src/lib/seo-estandar.ts` (templates de título/descrição,
> modificadores e tipos de peça) e o padrão de arquivos em `src/lib/seo-john-deere.ts` +
> `src/components/PaginaJohnDeereSEO.tsx`.
