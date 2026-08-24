import {
  Product,
  GateResult,
  PurchaseIntent,
  AuditLogEntry,
} from '../../types/index.js';

export async function fetchHealth() {
  const res = await fetch('/api/health');
  return res.json();
}

export async function fetchCatalog(): Promise<{ products: Product[] }> {
  const res = await fetch('/api/catalog');
  return res.json();
}

export async function sendChatMessage(message: string) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
  return res.json();
}

export async function executeOrderGate(
  intent: PurchaseIntent,
  simulatePaymentFailure: boolean = false
): Promise<GateResult> {
  const res = await fetch('/api/confirm-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ intent, simulatePaymentFailure }),
  });
  return res.json();
}

export async function fetchAuditLogs(decision: string = 'ALL'): Promise<{
  logs: AuditLogEntry[];
  total: number;
  sessionSpend: number;
}> {
  const res = await fetch(`/api/audit-logs?decision=${decision}`);
  return res.json();
}

export async function clearAuditLogs() {
  const res = await fetch('/api/audit-logs/clear', { method: 'POST' });
  return res.json();
}

export async function fetchSpecDoc(): Promise<string> {
  const res = await fetch('/api/spec');
  return res.text();
}
