import { z } from "zod";
import { PRODUCTS } from "../data/products";
import { retrieveRelevantProducts } from "../rag/retriever";

export const searchInputSchema = z.object({
  query: z.string().min(2),
  limit: z.number().int().positive().max(10).default(5)
});

export const compareInputSchema = z.object({
  productId: z.string().min(1)
});

export const recommendInputSchema = z.object({
  query: z.string().min(2),
  budget: z.number().positive().optional()
});

export const cartInputSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
  price: z.number().positive()
});

export function searchProducts(input: z.infer<typeof searchInputSchema>) {
  const q = input.query.toLowerCase();
  return PRODUCTS.filter((p) =>
    `${p.name} ${p.category} ${p.tags.join(" ")}`.toLowerCase().includes(q)
  ).slice(0, input.limit);
}

export function comparePrices(input: z.infer<typeof compareInputSchema>) {
  const product = PRODUCTS.find((p) => p.id === input.productId);
  if (!product) throw new Error(`Product ${input.productId} not found`);

  const sorted = [...product.storePrices].sort((a, b) => a.price - b.price);
  return {
    productId: product.id,
    productName: product.name,
    lowest: sorted[0],
    prices: sorted
  };
}

export function recommendProducts(input: z.infer<typeof recommendInputSchema>) {
  const candidates = retrieveRelevantProducts(input.query, 4);
  const filtered =
    input.budget === undefined
      ? candidates
      : candidates.filter((p) => p.price <= input.budget!);

  return filtered.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    rating: p.rating,
    why: `Matched tags/category for '${input.query}' and high rating ${p.rating}`
  }));
}

export function addToCart(input: z.infer<typeof cartInputSchema>) {
  return {
    action: "added",
    productId: input.productId,
    quantity: input.quantity,
    lineTotal: input.price * input.quantity
  };
}
