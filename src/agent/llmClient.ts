import OpenAI from "openai";
import { config } from "../config";
import { ToolCall, ToolName } from "../types";

interface PlanningResult {
  reasoning: string;
  toolCalls: ToolCall[];
}

const PLAN_SYSTEM_PROMPT = `You are a planning agent for an enterprise shopping assistant.
Return JSON only with shape:
{
  "reasoning": "short reason",
  "toolCalls": [{"tool": "product.search|product.comparePrices|product.recommend|cart.addItem", "params": {...}}]
}
Rules:
- use max 2 tool calls
- only generate calls that are necessary
- do not include markdown`;

export class LlmPlanner {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({ apiKey: config.OPENAI_API_KEY });
  }

  async plan(
    message: string,
    sessionId: string,
    userId: string
  ): Promise<PlanningResult> {
    const completion = await this.client.chat.completions.create({
      model: config.OPENAI_MODEL,
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: PLAN_SYSTEM_PROMPT },
        { role: "user", content: message }
      ]
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw) as {
      reasoning?: string;
      toolCalls?: Array<{ tool: ToolName; params: Record<string, unknown> }>;
    };

    return {
      reasoning: parsed.reasoning ?? "No reasoning provided",
      toolCalls: (parsed.toolCalls ?? []).map((t) => ({
        ...t,
        sessionId,
        userId,
        agentId: "coordinator-agent"
      }))
    };
  }

  async answer(message: string, toolSummary: string): Promise<string> {
    const completion = await this.client.chat.completions.create({
      model: config.OPENAI_MODEL,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a concise shopping assistant. Use tool results and provide safe, actionable response."
        },
        {
          role: "user",
          content: `User message: ${message}\nTool results: ${toolSummary}`
        }
      ]
    });

    return completion.choices[0]?.message?.content ?? "Sorry, I couldn't generate a response.";
  }
}
