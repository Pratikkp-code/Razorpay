export type ProductCategory =
  | 'electronics'
  | 'software'
  | 'books'
  | 'office_supplies'
  | 'cloud_services'
  | 'gift_cards'
  | 'gambling'
  | 'weapons'
  | 'crypto_vouchers'
  | 'luxury_high_value';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  stock: number;
  imageUrl: string;
  badge?: string;
  isRestricted?: boolean;
}

export interface PurchaseIntent {
  item_id: string;
  item_name: string;
  category: ProductCategory;
  quantity: number;
  unit_price: number;
  total_amount: number;
  currency: string;
  user_confirmed: boolean;
  confirmation_token?: string;
}

export interface GuardrailEvaluation {
  within_single_order_cap: boolean; // total_amount <= 5000
  within_session_cap: boolean;      // session_total + amount <= 15000
  category_allowed: boolean;        // category in allowed list
  stock_available: boolean;         // quantity <= stock
  user_confirmed: boolean;          // user signed confirmation card
  reasons: string[];
}

export type AuditDecision =
  | 'APPROVED'
  | 'BLOCKED'
  | 'PENDING_CONFIRMATION'
  | 'PAYMENT_FAILED';

export type AuditAction =
  | 'RAZORPAY_ORDER_CREATED'
  | 'RAZORPAY_PAYMENT_CAPTURED'
  | 'CONFIRMATION_REQUESTED'
  | 'BLOCKED_OVER_MAX_CAP'
  | 'BLOCKED_SESSION_CAP'
  | 'BLOCKED_RESTRICTED_CATEGORY'
  | 'BLOCKED_OUT_OF_STOCK'
  | 'BLOCKED_MISSING_CONFIRMATION'
  | 'PAYMENT_DECLINED_SIMULATED';

export interface RazorpayDetails {
  order_id?: string;
  receipt?: string;
  payment_id?: string;
  status?: string;
  error_code?: string;
  error_description?: string;
  mode?: 'LIVE_SDK' | 'SIMULATED_TEST';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  decision: AuditDecision;
  reasoning: string;
  action_taken: AuditAction;
  intent: PurchaseIntent;
  guardrails_evaluated: GuardrailEvaluation;
  razorpay_details?: RazorpayDetails;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
  intentProposal?: PurchaseIntent;
  requiresConfirmation?: boolean;
  productCard?: Product;
  auditRefId?: string;
  statusBadge?: {
    type: 'success' | 'warning' | 'danger' | 'info';
    label: string;
  };
}

export interface GateRequest {
  intent: PurchaseIntent;
  simulatePaymentFailure?: boolean;
}

export interface GateResult {
  approved: boolean;
  decision: AuditDecision;
  reasoning: string;
  action_taken: AuditAction;
  auditEntry: AuditLogEntry;
  razorpayDetails?: RazorpayDetails;
  messageForUser: string;
}
