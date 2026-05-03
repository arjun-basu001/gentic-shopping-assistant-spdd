import express from "express";
import { z } from "zod";
import { AgentOrchestrator } from "./agent/orchestrator";
import { LlmPlanner } from "./agent/llmClient";
import { AuditService } from "./audit/auditService";
import { config } from "./config";
import { GovernedToolGateway } from "./tools/gateway";

const app = express();
app.use(express.json());

const audit = new AuditService();
const planner = new LlmPlanner();
const gateway = new GovernedToolGateway(audit);
const orchestrator = new AgentOrchestrator(planner, gateway, audit);

const chatSchema = z.object({
  sessionId: z.string().min(1),
  userId: z.string().min(1),
  message: z.string().min(1),
  cartTotal: z.number().nonnegative().optional()
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "agentic-shopping-assistant-spdd" });
});

app.post("/chat", async (req, res) => {
  try {
    const payload = chatSchema.parse(req.body);
    const result = await orchestrator.handleChat(payload);
    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    audit.log("ERROR", { message });
    res.status(400).json({ ok: false, error: message });
  }
});

app.listen(config.PORT, () => {
  console.log(`Server listening on http://localhost:${config.PORT}`);
});
