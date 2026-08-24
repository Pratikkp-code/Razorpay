# RazorGuard AI Commerce — 5-Minute Pitch Script

**Razorpay AI Buildathon | Track 01: AI Growth & Agentic Commerce**

---

## Slide 1 — Opening Hook (0:00–0:30)

**Say:**
> "The hardest problem in agentic commerce isn't making an AI that can buy things. It's making an AI whose money decisions you can *explain, bound, and audit* — and that handles failure gracefully. That's exactly what RazorGuard AI is."

**Show:** App loading at http://localhost:3000. Point to the "HARD GATED GATEWAY" live badge in the header.

---

## Slide 2 — Architecture Walk (0:30–1:30)

**Say:**
> "Here's the key architectural decision that makes this different from 'an agent that calls payment APIs.' The LLM extracts a *structured PurchaseIntent* — item, quantity, total amount, category. That intent then goes through a synchronous Hard Boundary Guardrail Gate before ANY Razorpay API is ever called."

**Show:** Guardrail Pipeline tab — point to the 5 stages: Intent Parse → Cap Check → Category Gate → Inventory Gate → Human Signoff → Razorpay API.

**Say:**
> "The LLM has zero direct access to the payment endpoint. The gate code is deterministic TypeScript — not LLM-generated, not probabilistic. That's the difference between 'bounded' and 'hoping it works.'"

---

## Slide 3 — Live Demo: Happy Path (1:30–2:30)

**Say:**
> "Let me walk through a real transaction. I'll type 'Buy 1 Acoustic Pro Wireless Earbuds.'"

**Do:**
1. Type "Buy 1 Acoustic Pro Wireless Earbuds" in chat → Send
2. Point to Confirmation Card: "Notice this — the agent cannot touch Razorpay until I explicitly approve here. This is human-in-the-loop by construction, not by convention."
3. Click "Confirm & Authorize Razorpay Order"
4. Show the APPROVED result with Order ID and Audit Reference ID

**Say:**
> "Order created. Razorpay order ID is visible. And immediately, the audit trail has recorded the decision, the full intent payload, which guardrails passed, and the Razorpay order reference."

---

## Slide 4 — Deliberate Failure: Over Cap (2:30–3:15)

**Say:**
> "Now I'll trigger Failure Case A — attempting a ₹85,000 laptop purchase — which I deliberately injected into the catalog to prove graceful failure."

**Do:**
1. Click "🔴 Failure A: Over Cap (Laptop ₹85,000)"
2. Confirmation card appears — click Confirm
3. Show the BLOCKED response: "Order value ₹85,000 exceeds our test mode guardrail limit of ₹5,000."

**Say:**
> "The Razorpay API was never called. The gate stopped it in pure TypeScript, before network. The user sees a clean explanation — no stack trace, no 500 error. And in the Audit Trail, you can see the exact reasoning recorded: `BLOCKED_OVER_MAX_CAP`."

---

## Slide 5 — Audit Trail Viewer (3:15–4:00)

**Do:** Switch to "Audit Trail & Logs" tab.

**Say:**
> "Here's every decision this system made — fully searchable, filterable by decision type. Click any row and you get the Audit Inspector: the system rationale, the full guardrail evaluation matrix showing which of the 5 rules passed or failed, and the raw JSON payload."

**Show:** Click on the BLOCKED row → Inspector opens → point to guardrail matrix → `within_single_order_cap: FAIL`.

**Say:**
> "This is what 'explainable' means in practice. Not just a label — a structured record of *why* the money moved, or why it didn't."

---

## Slide 6 — Failure Case C: Gateway Decline (4:00–4:30)

**Say:**
> "One more — Failure Case C. This simulates the Razorpay test gateway declining the payment *after* all guardrails pass. Watch the graceful handling."

**Do:**
1. Start an earbuds order again
2. On Confirmation Card — click "Simulate Payment Decline"
3. Show: "Payment Declined (Razorpay Test Gateway)" message with `BAD_REQUEST_PAYMENT_DECLINED` code, no funds charged.

**Say:**
> "No unhandled exception. No user-visible stack trace. A clean message, audit entry recorded as `PAYMENT_FAILED`, and the session spend is not debited."

---

## Slide 7 — Wrap-Up (4:30–5:00)

**Say:**
> "To summarize: RazorGuard AI is a conversational checkout agent with a hard-coded safety boundary in TypeScript between the LLM and the payment API. The agent proposes. The gate decides. Every decision is audited with natural-language reasoning. Failures are named, tested, and handled cleanly."

**Show:** Guardrail Spec Doc tab.

**Say:**
> "And this spec doc — written *before* the first line of code — is the contract that made the engineering decisions obvious. That's the approach I'd bring to the Razorpay team."

---

## Panel Interview Follow-Up Points

- **"How would you scale this?"** → Move audit log to PostgreSQL. Add a proper identity layer (user session tokens). Rate-limit the gate per session.
- **"What if the LLM hallucinates a product ID?"** → Gate rejects any intent with `item_id` not in the catalog. `findProductById()` returns undefined → gate blocks `BLOCKED_OUT_OF_STOCK`.
- **"How is this different from just validating input?"** → The gate is not just input validation — it's a policy engine that evaluates *business rules* (spending cap, session limits, category policy) and produces *explainable audit records* for every decision.
- **"Why not use Razorpay MCP directly?"** → The LLM reads catalog/product data via structured API calls. But the actual payment capture (money movement) stays behind `evaluateAndExecuteOrder()` — the hard boundary. MCP is for read, not write.
