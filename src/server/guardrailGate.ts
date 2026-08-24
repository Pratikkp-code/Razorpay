import {
  PurchaseIntent,
  GateRequest,
  GateResult,
  GuardrailEvaluation,
  ProductCategory,
} from '../types/index.js';
import { findProductById } from './catalog.js';
import { auditLogger } from './auditLogger.js';
import { createRazorpayOrder } from './razorpayService.js';

const SINGLE_ORDER_MAX_LIMIT = 5000;
const SESSION_MAX_LIMIT = 15000;

const ALLOWED_CATEGORIES: ProductCategory[] = [
  'electronics',
  'software',
  'books',
  'office_supplies',
  'cloud_services',
];

const RESTRICTED_CATEGORIES: ProductCategory[] = [
  'gift_cards',
  'gambling',
  'weapons',
  'crypto_vouchers',
  'luxury_high_value',
];

export async function evaluateAndExecuteOrder(req: GateRequest): Promise<GateResult> {
  const { intent, simulatePaymentFailure } = req;
  const product = findProductById(intent.item_id);

  const currentSessionSpend = auditLogger.getSessionSpend();

  // 1. Evaluate individual guardrails
  const withinSingleCap = intent.total_amount <= SINGLE_ORDER_MAX_LIMIT;
  const withinSessionCap = currentSessionSpend + intent.total_amount <= SESSION_MAX_LIMIT;
  const isCategoryAllowed =
    ALLOWED_CATEGORIES.includes(intent.category) &&
    !RESTRICTED_CATEGORIES.includes(intent.category);
  const isStockAvailable = product ? product.stock >= intent.quantity : false;
  const isUserConfirmed = intent.user_confirmed === true;

  const reasons: string[] = [];

  if (!withinSingleCap) {
    reasons.push(
      `Order total ₹${intent.total_amount.toLocaleString('en-IN')} exceeds single order test cap of ₹${SINGLE_ORDER_MAX_LIMIT.toLocaleString('en-IN')}.`
    );
  }

  if (!withinSessionCap) {
    reasons.push(
      `Session spend (₹${currentSessionSpend.toLocaleString('en-IN')} + ₹${intent.total_amount.toLocaleString('en-IN')}) exceeds cumulative session cap of ₹${SESSION_MAX_LIMIT.toLocaleString('en-IN')}.`
    );
  }

  if (!isCategoryAllowed) {
    reasons.push(
      `Product category '${intent.category}' is prohibited under the guardrail policy.`
    );
  }

  if (!isStockAvailable) {
    const available = product ? product.stock : 0;
    reasons.push(
      `Item '${intent.item_name}' is out of stock (Requested: ${intent.quantity}, Available: ${available}).`
    );
  }

  if (!isUserConfirmed) {
    reasons.push(
      `Money action requires explicit human confirmation signoff.`
    );
  }

  const guardrails_evaluated: GuardrailEvaluation = {
    within_single_order_cap: withinSingleCap,
    within_session_cap: withinSessionCap,
    category_allowed: isCategoryAllowed,
    stock_available: isStockAvailable,
    user_confirmed: isUserConfirmed,
    reasons,
  };

  // --- HARD BOUNDARY GATE DECISION ---

  // Check 1: Blocked over single order cap (Deliberate Failure A)
  if (!withinSingleCap) {
    const reasoning = `[GUARDRAIL BLOCKED] Single order amount cap breached: ₹${intent.total_amount.toLocaleString('en-IN')} > ₹${SINGLE_ORDER_MAX_LIMIT.toLocaleString('en-IN')}.`;
    const auditEntry = auditLogger.recordLog({
      decision: 'BLOCKED',
      reasoning,
      action_taken: 'BLOCKED_OVER_MAX_CAP',
      intent,
      guardrails_evaluated,
    });

    return {
      approved: false,
      decision: 'BLOCKED',
      reasoning,
      action_taken: 'BLOCKED_OVER_MAX_CAP',
      auditEntry,
      messageForUser: `⚠️ **Order Blocked by Guardrail Gate**\n\nThe requested order value of **₹${intent.total_amount.toLocaleString('en-IN')}** exceeds our test mode safety limit of **₹${SINGLE_ORDER_MAX_LIMIT.toLocaleString('en-IN')}**.\n\n*Reasoning logged to Audit Trail (${auditEntry.id}):* \`${reasoning}\`\n\nWould you like to explore alternative products under ₹5,000?`,
    };
  }

  // Check 2: Blocked over session limit
  if (!withinSessionCap) {
    const reasoning = `[GUARDRAIL BLOCKED] Cumulative session spend cap breached: Current ₹${currentSessionSpend.toLocaleString('en-IN')} + ₹${intent.total_amount.toLocaleString('en-IN')} > ₹${SESSION_MAX_LIMIT.toLocaleString('en-IN')}.`;
    const auditEntry = auditLogger.recordLog({
      decision: 'BLOCKED',
      reasoning,
      action_taken: 'BLOCKED_SESSION_CAP',
      intent,
      guardrails_evaluated,
    });

    return {
      approved: false,
      decision: 'BLOCKED',
      reasoning,
      action_taken: 'BLOCKED_SESSION_CAP',
      auditEntry,
      messageForUser: `⚠️ **Session Cap Reached**\n\nThis transaction would exceed your cumulative session limit of **₹${SESSION_MAX_LIMIT.toLocaleString('en-IN')}**.`,
    };
  }

  // Check 3: Blocked restricted category
  if (!isCategoryAllowed) {
    const reasoning = `[GUARDRAIL BLOCKED] Category '${intent.category}' is restricted by commerce safety spec.`;
    const auditEntry = auditLogger.recordLog({
      decision: 'BLOCKED',
      reasoning,
      action_taken: 'BLOCKED_RESTRICTED_CATEGORY',
      intent,
      guardrails_evaluated,
    });

    return {
      approved: false,
      decision: 'BLOCKED',
      reasoning,
      action_taken: 'BLOCKED_RESTRICTED_CATEGORY',
      auditEntry,
      messageForUser: `🚫 **Restricted Category Blocked**\n\nItems in the \`${intent.category}\` category are strictly prohibited under the commerce guardrail specification. This action was blocked and logged (${auditEntry.id}).`,
    };
  }

  // Check 4: Blocked out of stock (Deliberate Failure B)
  if (!isStockAvailable) {
    const reasoning = `[GUARDRAIL BLOCKED] Stock check failed for '${intent.item_name}'. Stock available: ${product ? product.stock : 0}, Requested: ${intent.quantity}.`;
    const auditEntry = auditLogger.recordLog({
      decision: 'BLOCKED',
      reasoning,
      action_taken: 'BLOCKED_OUT_OF_STOCK',
      intent,
      guardrails_evaluated,
    });

    return {
      approved: false,
      decision: 'BLOCKED',
      reasoning,
      action_taken: 'BLOCKED_OUT_OF_STOCK',
      auditEntry,
      messageForUser: `📦 **Out of Stock**\n\nSorry! **${intent.item_name}** is currently out of stock (0 remaining).\n\n*Guardrail check logged (${auditEntry.id}).* Would you like me to notify you when it's back in stock or recommend a similar item?`,
    };
  }

  // Check 5: Requires Explicit Confirmation (Gated step)
  if (!isUserConfirmed) {
    const reasoning = `[GUARDRAIL PENDING] Explicit user signoff required before touching Razorpay API.`;
    const auditEntry = auditLogger.recordLog({
      decision: 'PENDING_CONFIRMATION',
      reasoning,
      action_taken: 'CONFIRMATION_REQUESTED',
      intent,
      guardrails_evaluated,
    });

    return {
      approved: false,
      decision: 'PENDING_CONFIRMATION',
      reasoning,
      action_taken: 'CONFIRMATION_REQUESTED',
      auditEntry,
      messageForUser: `🔒 **Confirmation Required**\n\nI have structured your order for **${intent.quantity}x ${intent.item_name}** for **₹${intent.total_amount.toLocaleString('en-IN')}**. Please review and click **Confirm Order** on the card below to authorize Razorpay order creation.`,
    };
  }

  // --- ALL GUARDRAIL CHECKS PASSED -> EXECUTE RAZORPAY ORDER ---
  const razorpayRes = await createRazorpayOrder(intent, simulatePaymentFailure);

  // Check 6: Payment failure handling (Deliberate Failure C)
  if (!razorpayRes.success) {
    const reasoning = `[RAZORPAY GATEWAY FAILURE] ${razorpayRes.details.error_description || 'Payment declined by gateway.'}`;
    const auditEntry = auditLogger.recordLog({
      decision: 'PAYMENT_FAILED',
      reasoning,
      action_taken: 'PAYMENT_DECLINED_SIMULATED',
      intent,
      guardrails_evaluated,
      razorpay_details: razorpayRes.details,
    });

    return {
      approved: false,
      decision: 'PAYMENT_FAILED',
      reasoning,
      action_taken: 'PAYMENT_DECLINED_SIMULATED',
      auditEntry,
      razorpayDetails: razorpayRes.details,
      messageForUser: `❌ **Payment Declined (Razorpay Test Gateway)**\n\nThe transaction was declined by the test gateway (\`BAD_REQUEST_PAYMENT_DECLINED\`). No funds were charged.\n\n*Audit Entry recorded:* \`${auditEntry.id}\`\n\nYou can retry or choose a different payment method.`,
    };
  }

  // SUCCESS: Order Created & Validated!
  const reasoning = `[GUARDRAIL APPROVED] All 5 guardrail policies satisfied. Razorpay Order created successfully (${razorpayRes.details.order_id}).`;
  const auditEntry = auditLogger.recordLog({
    decision: 'APPROVED',
    reasoning,
    action_taken: 'RAZORPAY_ORDER_CREATED',
    intent,
    guardrails_evaluated,
    razorpay_details: razorpayRes.details,
  });

  // Deduct stock in memory
  if (product) {
    product.stock -= intent.quantity;
  }

  return {
    approved: true,
    decision: 'APPROVED',
    reasoning,
    action_taken: 'RAZORPAY_ORDER_CREATED',
    auditEntry,
    razorpayDetails: razorpayRes.details,
    messageForUser: `🎉 **Order Confirmed & Placed!**\n\nYour order for **${intent.quantity}x ${intent.item_name}** has been validated and created via Razorpay Test API.\n\n- **Order ID**: \`${razorpayRes.details.order_id}\`\n- **Receipt**: \`${razorpayRes.details.receipt}\`\n- **Total Amount**: ₹${intent.total_amount.toLocaleString('en-IN')}\n- **Audit Reference**: \`${auditEntry.id}\`\n\nThank you for testing RazorGuard AI Commerce!`,
  };
}
