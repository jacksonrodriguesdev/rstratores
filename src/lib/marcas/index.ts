// Registro das marcas com hub de SEO próprio (/repuestos-<slug>/*). O sitemap itera esta lista.
import type { MarcaConfig } from "../marca-seo";
import { JOHN_DEERE } from "./john-deere";
import { MASSEY_FERGUSON } from "./massey-ferguson";
import { NEW_HOLLAND } from "./new-holland";
import { VALTRA } from "./valtra";
import { CASE_IH } from "./case-ih";
import { FORD } from "./ford";
import { AGRALE } from "./agrale";

export const MARCAS: MarcaConfig[] = [
  JOHN_DEERE,
  MASSEY_FERGUSON,
  NEW_HOLLAND,
  VALTRA,
  CASE_IH,
  FORD,
  AGRALE,
];

export const marcaPorSlug = (slug: string) => MARCAS.find((m) => m.slug === slug);
