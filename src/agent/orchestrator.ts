import { AuditService } from "../audit/auditService";
import { validateUserMessage, enforceRateLimit } from "../guards/policyGuards";
import { GovernedToolGateway } from "../tools/gateway";
import { AgentResponse, ChatRequest, ToolResult } from "../types";
import { LlmPlanner } from "./llmClient";

export class AgentOrchestrator {
  constructor(
    private readonly planner: LlmPlanner,
    private readonly gateway: GovernedToolGateway,
    private readonly audit: AuditService
  ) {}

  async handleChat(input: ChatRequest): Promise<AgentResponse> {
    this.audit.log("REQUEST_RECEIVED", input as unknown as Record<string, unknown>);

    const safety = validateUserMessage(input.message);
    if (!safety.allowed) {
      this.audit.log("POLICY_BLOCK", {
        scope: "message",
        reason: safety.reason,
        sessionId: input.sessionId,
        userId: input.userId
      });
      return {
        sessionId: input.sessionId,
        blocked: true,
        answer: `Request blocked by policy guard: ${safety.reason}`,
        toolResults: []
      };
    }

    const rate = enforceRateLimit(input.sessionId);
    if (!rate.allowed) {
      this.audit.log("POLICY_BLOCK", {
        scope: "rate-limit",
        reason: rate.reason,
        sessionId: input.sessionId
      });
      return {
        sessionId: input.sessionId,
        blocked: true,
        answer: rate.reason ?? "Rate limit exceeded",
        toolResults: []
      };
    }

    const plan = await this.planner.plan(input.message, input.sessionId, input.userId);
    this.audit.log("AGENT_DECISION", {
      reasoning: plan.reasoning,
      plannedTools: plan.toolCalls.map((x) => x.tool),
      sessionId: input.sessionId
    });

    const toolResults: ToolResult[] = [];
    for (let i = 0; i < plan.toolCalls.length; i += 1) {
      const call = plan.toolCalls[i];
      const result = await this.gateway.execute(call, {
        cartTotal: input.cartTotal ?? 0,
        toolCallsUsed: i
      });
      toolResults.push(result);
    }

    const summary = JSON.stringify(toolResults);
    const answer = await this.planner.answer(input.message, summary);
    this.audit.log("AGENT_RESPONSE", {
      sessionId: input.sessionId,
      toolCount: toolResults.length
    });

    return {
      sessionId: input.sessionId,
      answer,
      toolResults
    };
  }
}
