import { AuditService } from "../audit/auditService";
import { evaluateToolPolicy } from "../guards/policyGuards";
import { ToolCall, ToolResult } from "../types";
import {
  addToCart,
  cartInputSchema,
  compareInputSchema,
  comparePrices,
  recommendInputSchema,
  recommendProducts,
  searchInputSchema,
  searchProducts
} from "./catalog";

export class GovernedToolGateway {
  constructor(private readonly audit: AuditService) {}

  async execute(
    call: ToolCall,
    context: { cartTotal: number; toolCallsUsed: number }
  ): Promise<ToolResult> {
    const policy = evaluateToolPolicy(call, context);
    if (!policy.allowed) {
      this.audit.log("POLICY_BLOCK", {
        scope: "tool",
        tool: call.tool,
        reason: policy.reason,
        sessionId: call.sessionId,
        userId: call.userId
      });
      return { tool: call.tool, ok: false, error: policy.reason };
    }

    this.audit.log("TOOL_CALL", {
      tool: call.tool,
      params: call.params,
      sessionId: call.sessionId,
      userId: call.userId
    });

    try {
      let data: unknown;
      switch (call.tool) {
        case "product.search":
          data = searchProducts(searchInputSchema.parse(call.params));
          break;
        case "product.comparePrices":
          data = comparePrices(compareInputSchema.parse(call.params));
          break;
        case "product.recommend":
          data = recommendProducts(recommendInputSchema.parse(call.params));
          break;
        case "cart.addItem":
          data = addToCart(cartInputSchema.parse(call.params));
          break;
        default:
          throw new Error(`Unsupported tool ${(call as ToolCall).tool}`);
      }

      this.audit.log("TOOL_RESULT", {
        tool: call.tool,
        ok: true,
        sessionId: call.sessionId
      });
      return { tool: call.tool, ok: true, data };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown tool error";
      this.audit.log("TOOL_RESULT", {
        tool: call.tool,
        ok: false,
        error: message,
        sessionId: call.sessionId
      });
      return { tool: call.tool, ok: false, error: message };
    }
  }
}
