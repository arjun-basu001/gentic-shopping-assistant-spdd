import { blockedKeywords, config } from "../config";
import { PolicyDecision, ToolCall } from "../types";

const requestWindowStore = new Map<string, number[]>();

export function validateUserMessage(message: string): PolicyDecision {
  const normalized = message.toLowerCase();
  const found = blockedKeywords.find((w) => normalized.includes(w));

  if (found) {
    return {
      allowed: false,
      reason: `Message contains blocked keyword: ${found}`
    };
  }

  return { allowed: true };
}

export function enforceRateLimit(sessionId: string): PolicyDecision {
  const now = Date.now();
  const windowMs = 60_000;
  const bucket = requestWindowStore.get(sessionId) ?? [];
  const fresh = bucket.filter((t) => now - t < windowMs);

  if (fresh.length >= config.RATE_LIMIT_PER_MINUTE) {
    requestWindowStore.set(sessionId, fresh);
    return { allowed: false, reason: "Rate limit exceeded for this session" };
  }

  fresh.push(now);
  requestWindowStore.set(sessionId, fresh);
  return { allowed: true };
}

export function evaluateToolPolicy(
  call: ToolCall,
  context: { cartTotal: number; toolCallsUsed: number }
): PolicyDecision {
  if (context.toolCallsUsed >= config.MAX_TOOL_CALLS_PER_REQUEST) {
    return {
      allowed: false,
      reason: `Tool call budget exceeded (${config.MAX_TOOL_CALLS_PER_REQUEST})`
    };
  }

  if (call.tool === "cart.addItem") {
    const itemPrice = Number(call.params.price ?? 0);
    const projected = context.cartTotal + itemPrice;

    if (projected > config.MAX_SESSION_BUDGET_USD) {
      return {
        allowed: false,
        reason: `Projected cart total ${projected} exceeds max budget ${config.MAX_SESSION_BUDGET_USD}`
      };
    }
  }

  return { allowed: true };
}
