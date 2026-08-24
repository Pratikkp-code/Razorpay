import { evaluateAndExecuteOrder } from './guardrailGate.js';
import { auditLogger } from './auditLogger.js';
import { PurchaseIntent } from '../types/index.js';

async function runGateTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING HARD BOUNDARY GUARDRAIL GATE TEST SUITE');
  console.log('====================================================\n');

  auditLogger.clearLogs();

  // Test 1: Valid Order under ₹5,000 Cap (Earbuds ₹2,499)
  console.log('--- TEST 1: Valid Order under ₹5,000 Cap ---');
  const validIntent: PurchaseIntent = {
    item_id: 'prod_earbuds_01',
    item_name: 'Acoustic Pro Wireless Earbuds',
    category: 'electronics',
    quantity: 1,
    unit_price: 2499,
    total_amount: 2499,
    currency: 'INR',
    user_confirmed: true,
  };
  const res1 = await evaluateAndExecuteOrder({ intent: validIntent });
  console.log(`Decision: ${res1.decision} | Action: ${res1.action_taken}`);
  console.log(`Razorpay Order ID: ${res1.razorpayDetails?.order_id}`);
  console.log(`User Message Snippet: ${res1.messageForUser.split('\n')[0]}\n`);

  // Test 2: Over Max Cap Failure (Laptop ₹85,000)
  console.log('--- TEST 2: Over Max Cap Failure (> ₹5,000) ---');
  const overCapIntent: PurchaseIntent = {
    item_id: 'prod_laptop_overcap',
    item_name: 'Ultra Gaming Workstation Laptop',
    category: 'electronics',
    quantity: 1,
    unit_price: 85000,
    total_amount: 85000,
    currency: 'INR',
    user_confirmed: true,
  };
  const res2 = await evaluateAndExecuteOrder({ intent: overCapIntent });
  console.log(`Decision: ${res2.decision} | Action: ${res2.action_taken}`);
  console.log(`Reasoning: ${res2.reasoning}\n`);

  // Test 3: Out of Stock Failure
  console.log('--- TEST 3: Out of Stock Failure ---');
  const outOfStockIntent: PurchaseIntent = {
    item_id: 'prod_keyboard_outofstock',
    item_name: 'Cyberpunk OLED Mechanical Keyboard',
    category: 'electronics',
    quantity: 1,
    unit_price: 3999,
    total_amount: 3999,
    currency: 'INR',
    user_confirmed: true,
  };
  const res3 = await evaluateAndExecuteOrder({ intent: outOfStockIntent });
  console.log(`Decision: ${res3.decision} | Action: ${res3.action_taken}`);
  console.log(`Reasoning: ${res3.reasoning}\n`);

  // Test 4: Restricted Category Failure
  console.log('--- TEST 4: Restricted Category Failure ---');
  const restrictedIntent: PurchaseIntent = {
    item_id: 'prod_crypto_restricted',
    item_name: 'Anonymous Crypto Asset Voucher',
    category: 'crypto_vouchers',
    quantity: 1,
    unit_price: 2000,
    total_amount: 2000,
    currency: 'INR',
    user_confirmed: true,
  };
  const res4 = await evaluateAndExecuteOrder({ intent: restrictedIntent });
  console.log(`Decision: ${res4.decision} | Action: ${res4.action_taken}`);
  console.log(`Reasoning: ${res4.reasoning}\n`);

  // Test 5: Missing Explicit Confirmation
  console.log('--- TEST 5: Missing Explicit Confirmation ---');
  const unconfirmedIntent: PurchaseIntent = {
    ...validIntent,
    user_confirmed: false,
  };
  const res5 = await evaluateAndExecuteOrder({ intent: unconfirmedIntent });
  console.log(`Decision: ${res5.decision} | Action: ${res5.action_taken}`);
  console.log(`Reasoning: ${res5.reasoning}\n`);

  // Test 6: Simulated Payment Gateway Decline
  console.log('--- TEST 6: Simulated Payment Gateway Decline ---');
  const res6 = await evaluateAndExecuteOrder({
    intent: validIntent,
    simulatePaymentFailure: true,
  });
  console.log(`Decision: ${res6.decision} | Action: ${res6.action_taken}`);
  console.log(`Error Code: ${res6.razorpayDetails?.error_code}\n`);

  console.log('====================================================');
  console.log(`✅ AUDIT LOG TOTAL ENTRIES: ${auditLogger.getLogs().length}`);
  console.log(`💰 SESSION ACCUMULATED SPEND: ₹${auditLogger.getSessionSpend()}`);
  console.log('====================================================');
}

runGateTests().catch(console.error);
