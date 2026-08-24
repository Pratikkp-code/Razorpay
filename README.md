# RazorGuard AI Commerce

**Razorpay AI Buildathon — Track 01: AI Growth & Agentic Commerce**

> An explainable, bounded, gated, and audited conversational checkout agent powered by Razorpay Test Mode APIs.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                       User Chat Input                            │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│           NLP Intent Parser (src/server/nlpEngine.ts)            │
│     Extracts: item, quantity, price, category                    │
└─────────────────────────────┬───────────────────────────────────┘
                              │ Structured PurchaseIntent object
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│         HARD BOUNDARY GUARDRAIL GATE (guardrailGate.ts)          │
│                                                                  │
│  Rule 1: Amount Cap Check  (total ≤ ₹5,000)                     │
│  Rule 2: Session Cap Check (session total ≤ ₹15,000)            │
│  Rule 3: Category Policy   (allowed list only)                   │
│  Rule 4: Inventory Gate    (quantity ≤ stock)                    │
│  Rule 5: Explicit Signoff  (user_confirmed == true)              │
│                                                                  │
└──────────────┬──────────────────────────┬───────────────────────┘
               │ BLOCKED                  │ APPROVED
               ▼                          ▼
  ┌────────────────────┐     ┌────────────────────────────┐
  │ Graceful Failure   │     │  Razorpay Test API          │
  │ (User explanation) │     │  createOrder() — ONLY       │
  └────────────────────┘     │  reachable AFTER gate pass  │
               │             └────────────┬───────────────┘
               │                          │
               └──────────────┬───────────┘
                              ▼
              ┌───────────────────────────────────┐
              │        AUDIT LOG (append-only)     │
              │  id | timestamp | decision         │
              │  reasoning | action_taken | intent │
              │  guardrails_evaluated | rzp_details│
              └───────────────────────────────────┘
```

---

## How This Satisfies "The Bar" (Track 01 Requirements)

| Requirement | Implementation |
|---|---|
| **Explainable** | Every gate decision includes a `reasoning` string logged verbatim. The Pipeline Visualizer shows stage-by-stage breakdown. Audit Inspector reveals full guardrail matrix. |
| **Bounded** | Hard-coded cap of ₹5,000/order & ₹15,000/session. `evaluateAndExecuteOrder()` is the only function that touches Razorpay APIs. |
| **Gated** | LLM/NLP layer outputs a structured `PurchaseIntent`. It **never** calls payment APIs directly. Every intent goes through `evaluateAndExecuteOrder()` which enforces all 5 rules synchronously. |
| **Audit Trail** | Every evaluation (approved, blocked, pending, failed) is recorded to `audit_logs.json` with immutable append-only logging. Searchable UI with JSON Inspector. |
| **Graceful Failure** | 3 named failure cases (Over Cap, Out of Stock, Gateway Decline) return clear, human-readable agent messages. Zero unhandled stack traces exposed to the user. |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Node.js, Express, TypeScript, tsx |
| **Frontend** | React 18, Vite, Lucide Icons |
| **Payments** | Razorpay Node SDK (Test Mode) |
| **Styling** | Vanilla CSS — Glassmorphism Dark Mode |
| **Design System** | Stitch MCP ("Cybernetic Sentinel" system) |
| **Persistence** | JSON file-based append-only audit log |
| **NLP** | Rule-based intent parser (deterministic, no hallucination) |

---

## Project Structure

```
Razorpay/
├── guardrail_spec.md          # ← Written FIRST, before any code
├── index.html
├── vite.config.ts
├── package.json
├── tsconfig.json
├── .env.example
├── src/
│   ├── types/
│   │   └── index.ts           # Shared TypeScript interfaces
│   ├── server/
│   │   ├── index.ts           # Express API server
│   │   ├── guardrailGate.ts   # HARD BOUNDARY — Core validation engine
│   │   ├── razorpayService.ts # Razorpay API integration
│   │   ├── auditLogger.ts     # Immutable append-only logger
│   │   ├── nlpEngine.ts       # Intent parser
│   │   ├── catalog.ts         # Product catalog + failure test items
│   │   └── testGate.ts        # Standalone gate verification test
│   └── client/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css          # Design system tokens
│       ├── services/
│       │   └── api.ts         # Frontend API client
│       └── components/
│           ├── Header.tsx
│           ├── ChatCheckout.tsx      # Conversational agent UI
│           ├── ConfirmationCard.tsx  # Human-in-the-loop gate
│           ├── PipelineVisualizer.tsx # 5-stage trace visualizer
│           ├── AuditDashboard.tsx    # Audit log viewer
│           ├── ProductCatalog.tsx    # Product grid + test cases
│           └── SpecViewer.tsx        # Live spec doc viewer
├── docs/
│   ├── checkout_design.webp   # Stitch Conversational Checkout mockup
│   └── audit_dashboard_design.webp # Stitch Audit Trail mockup
└── audit_logs.json            # (auto-generated, gitignored)
```

---

## Setup & Running

### Prerequisites
- Node.js v20+
- Razorpay Test Mode account (optional — simulation works without real keys)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd Razorpay
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env and set your real Razorpay test keys (or leave defaults for simulation mode)
```

```env
RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_HERE
RAZORPAY_KEY_SECRET=YOUR_SECRET_HERE
PORT=5001
SINGLE_ORDER_MAX_CAP=5000
SESSION_MAX_CAP=15000
```

### 3. Run Development Servers

```bash
# Terminal 1: Backend server (port 5001)
npm run dev:server

# Terminal 2: Frontend dev server (port 3000)
npm run dev:client
```

Then open: **http://localhost:3000**

### 4. Verify Backend Gate (standalone test)

```bash
npm run test:gate
```

This runs 6 gate evaluations covering all scenarios:
- ✅ Valid Order (₹2,499 Earbuds) → APPROVED
- ❌ Over Cap (₹85,000 Laptop) → BLOCKED_OVER_MAX_CAP
- ❌ Out of Stock (Keyboard) → BLOCKED_OUT_OF_STOCK
- ❌ Restricted Category (Crypto Voucher) → BLOCKED_RESTRICTED_CATEGORY
- ⏳ No Confirmation → PENDING_CONFIRMATION
- ❌ Gateway Decline → PAYMENT_DECLINED_SIMULATED

---

## 3 Injected Deliberate Failure Scenarios

### Failure A — Over Amount Cap (₹85,000 Gaming Laptop)
The Guardrail Gate rejects the order before Razorpay API is ever called.
```json
{
  "decision": "BLOCKED",
  "action_taken": "BLOCKED_OVER_MAX_CAP",
  "reasoning": "[GUARDRAIL BLOCKED] Single order amount cap breached: ₹85,000 > ₹5,000."
}
```

### Failure B — Out of Stock (Cyberpunk OLED Keyboard)
Inventory gate catches zero-stock and blocks immediately.
```json
{
  "decision": "BLOCKED",
  "action_taken": "BLOCKED_OUT_OF_STOCK",
  "reasoning": "[GUARDRAIL BLOCKED] Stock check failed. Stock available: 0, Requested: 1."
}
```

### Failure C — Gateway Payment Decline (Simulated Razorpay)
Tests graceful failure handling at the Razorpay API boundary.
```json
{
  "decision": "PAYMENT_FAILED",
  "action_taken": "PAYMENT_DECLINED_SIMULATED",
  "reasoning": "Simulated Razorpay test card decline: Transaction was rejected by card issuer."
}
```

---

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/health` | GET | System health + Razorpay gateway mode + session spend |
| `/api/catalog` | GET | Full product catalog (including failure test items) |
| `/api/chat` | POST | NLP intent parsing from natural language message |
| `/api/confirm-order` | POST | **Hard Boundary Guardrail Gate** — validates & executes |
| `/api/audit-logs` | GET | Paginated, filterable audit trail |
| `/api/audit-logs/clear` | POST | Reset audit logs and session spend |
| `/api/spec` | GET | Serve guardrail_spec.md content |

---

## Guardrail Spec Summary

See [guardrail_spec.md](./guardrail_spec.md) for the complete specification (written before any code was implemented).

**Key Constraints:**
- Max single order: **₹5,000**
- Max session total: **₹15,000**
- Allowed categories: `electronics`, `software`, `books`, `office_supplies`, `cloud_services`
- Every payment action requires **explicit human confirmation** before Razorpay API is called
- All decisions logged to immutable audit trail with full reasoning

---

## Design Screens (Stitch MCP Generated)

Designs generated using the Stitch MCP "Cybernetic Sentinel" design system.

### Conversational Checkout
Dark-mode glassmorphism chat interface with quick test presets and human-in-the-loop confirmation card.

### Audit Trail Dashboard
Filterable log table with JSON Inspector drawer showing full guardrail evaluation matrix per entry.

---

*Built for Razorpay AI Buildathon — September 2026*
