import { PRODUCTS } from "../data/products";
import { Product } from "../types";

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function scoreProduct(queryTokens: string[], product: Product): number {
  const docTokens = tokenize(
    `${product.name} ${product.category} ${product.tags.join(" ")}`
  );
  const tokenSet = new Set(docTokens);
  return queryTokens.reduce((acc, t) => acc + (tokenSet.has(t) ? 1 : 0), 0) +
    product.rating / 5;
}

export function retrieveRelevantProducts(query: string, topK = 3): Product[] {
  const q = tokenize(query);
  return [...PRODUCTS]
    .map((p) => ({ product: p, score: scoreProduct(q, p) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((x) => x.product);
}
