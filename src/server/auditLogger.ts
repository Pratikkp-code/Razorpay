import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  AuditLogEntry,
  AuditDecision,
  AuditAction,
  PurchaseIntent,
  GuardrailEvaluation,
  RazorpayDetails,
} from '../types/index.js';

const LOG_FILE_PATH = path.join(process.cwd(), 'audit_logs.json');

class AuditLogger {
  private logs: AuditLogEntry[] = [];
  private sessionTotalSpend: number = 0;

  constructor() {
    this.loadLogsFromFile();
  }

  private loadLogsFromFile() {
    try {
      if (fs.existsSync(LOG_FILE_PATH)) {
        const data = fs.readFileSync(LOG_FILE_PATH, 'utf-8');
        this.logs = JSON.parse(data);
        // Calculate session total spend from APPROVED orders
        this.sessionTotalSpend = this.logs
          .filter((l) => l.decision === 'APPROVED')
          .reduce((sum, l) => sum + (l.intent.total_amount || 0), 0);
      }
    } catch (err) {
      console.warn('Could not read audit log file, starting with empty logs:', err);
      this.logs = [];
    }
  }

  private saveLogsToFile() {
    try {
      fs.writeFileSync(LOG_FILE_PATH, JSON.stringify(this.logs, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save audit logs to file:', err);
    }
  }

  public recordLog(params: {
    decision: AuditDecision;
    reasoning: string;
    action_taken: AuditAction;
    intent: PurchaseIntent;
    guardrails_evaluated: GuardrailEvaluation;
    razorpay_details?: RazorpayDetails;
  }): AuditLogEntry {
    const entry: AuditLogEntry = {
      id: `audit_${uuidv4().substring(0, 8)}`,
      timestamp: new Date().toISOString(),
      decision: params.decision,
      reasoning: params.reasoning,
      action_taken: params.action_taken,
      intent: params.intent,
      guardrails_evaluated: params.guardrails_evaluated,
      razorpay_details: params.razorpay_details,
    };

    this.logs.unshift(entry); // newest first

    if (params.decision === 'APPROVED') {
      this.sessionTotalSpend += params.intent.total_amount;
    }

    this.saveLogsToFile();
    return entry;
  }

  public getLogs(limit: number = 100): AuditLogEntry[] {
    return this.logs.slice(0, limit);
  }

  public getLogById(id: string): AuditLogEntry | undefined {
    return this.logs.find((l) => l.id === id);
  }

  public getSessionSpend(): number {
    return this.sessionTotalSpend;
  }

  public clearLogs() {
    this.logs = [];
    this.sessionTotalSpend = 0;
    this.saveLogsToFile();
  }
}

export const auditLogger = new AuditLogger();
