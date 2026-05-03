export type ToolName =
  | "product.search"
  | "product.comparePrices"
  | "product.recommend"
  | "cart.addItem";

export interface ChatRequest {
  sessionId: string;
  userId: string;
  message: string;
  cartTotal?: number;
}

export interface ToolCall {
  tool: ToolName;
  params: Record<string, unknown>;
  agentId: string;
  sessionId: string;
  userId: string;
}

export interface ToolResult {
  tool: ToolName;
  ok: boolean;
  data?: unknown;
  error?: string;
}

export interface PolicyDecision {
  allowed: boolean;
  reason?: string;
}

export interface AgentResponse {
  sessionId: string;
  answer: string;
  toolResults: ToolResult[];
  blocked?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  tags: string[];
  storePrices: Array<{ store: string; price: number }>;
}
