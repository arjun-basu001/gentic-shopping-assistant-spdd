import fs from "fs";
import path from "path";
import { config } from "../config";

export type AuditEventType =
  | "REQUEST_RECEIVED"
  | "POLICY_BLOCK"
  | "TOOL_CALL"
  | "TOOL_RESULT"
  | "AGENT_DECISION"
  | "AGENT_RESPONSE"
  | "ERROR";

export class AuditService {
  private readonly logPath = path.resolve(config.AUDIT_LOG_PATH);

  constructor() {
    const dir = path.dirname(this.logPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }

  log(eventType: AuditEventType, payload: Record<string, unknown>): void {
    const event = {
      ts: new Date().toISOString(),
      eventType,
      payload
    };
    const line = JSON.stringify(event);
    fs.appendFileSync(this.logPath, `${line}\n`, "utf-8");
    if (config.NODE_ENV !== "production") {
      // Lightweight console observability for demo mode.
      console.log(`[AUDIT] ${line}`);
    }
  }
}
