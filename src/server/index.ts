import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { PRODUCTS_CATALOG } from './catalog.js';
import { auditLogger } from './auditLogger.js';
import { evaluateAndExecuteOrder } from './guardrailGate.js';
import { parseUserMessage } from './nlpEngine.js';
import { getRazorpayPublicConfig } from './razorpayService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// 1. Health & Config Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'RazorGuard AI Commerce',
    version: '1.0.0',
    track: 'Track 01 - AI Growth & Agentic Commerce',
    razorpay: getRazorpayPublicConfig(),
    sessionSpend: auditLogger.getSessionSpend(),
  });
});

// 2. Catalog Endpoint
app.get('/api/catalog', (req, res) => {
  res.json({
    products: PRODUCTS_CATALOG,
    total: PRODUCTS_CATALOG.length,
  });
});

// 3. Conversational Chat Endpoint (Intent Parser)
app.post('/api/chat', (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message payload required' });
  }

  const result = parseUserMessage(message);
  res.json(result);
});

// 4. Hard Boundary Guardrail Gate Execution Endpoint
app.post('/api/confirm-order', async (req, res) => {
  const { intent, simulatePaymentFailure } = req.body;

  if (!intent || !intent.item_id || !intent.total_amount) {
    return res.status(400).json({ error: 'Invalid intent payload' });
  }

  try {
    const gateResult = await evaluateAndExecuteOrder({
      intent,
      simulatePaymentFailure: !!simulatePaymentFailure,
    });

    res.json(gateResult);
  } catch (err: any) {
    console.error('Guardrail Gate Execution Error:', err);
    res.status(500).json({
      approved: false,
      decision: 'BLOCKED',
      reasoning: `Server execution exception: ${err.message}`,
      messageForUser: 'An unexpected server error occurred during gate evaluation.',
    });
  }
});

// 5. Audit Logs Endpoint
app.get('/api/audit-logs', (req, res) => {
  const decision = req.query.decision as string;
  let logs = auditLogger.getLogs(100);

  if (decision && decision !== 'ALL') {
    logs = logs.filter((l) => l.decision === decision);
  }

  res.json({
    logs,
    total: logs.length,
    sessionSpend: auditLogger.getSessionSpend(),
  });
});

// 6. Reset Audit Logs
app.post('/api/audit-logs/clear', (req, res) => {
  auditLogger.clearLogs();
  res.json({ success: true, message: 'Audit logs reset' });
});

// 7. Get Guardrail Spec Doc
app.get('/api/spec', (req, res) => {
  try {
    const specPath = path.join(process.cwd(), 'guardrail_spec.md');
    const specContent = fs.readFileSync(specPath, 'utf-8');
    res.send(specContent);
  } catch (err) {
    res.status(404).json({ error: 'Guardrail spec file not found' });
  }
});

const distPath = path.join(process.cwd(), "dist");

app.use(express.static(distPath));

app.get("*", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, () => {
  console.log(`🚀 RazorGuard AI Backend running on http://localhost:${PORT}`);
  console.log(`🔒 Guardrail Gate active | Cap: ₹5,000 | Audit Logger ready`);
});
