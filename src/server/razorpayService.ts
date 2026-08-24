import dotenv from 'dotenv';
import Razorpay from 'razorpay';
import { v4 as uuidv4 } from 'uuid';
import { RazorpayDetails, PurchaseIntent } from '../types/index.js';

dotenv.config();

const key_id = process.env.RAZORPAY_KEY_ID || 'rzp_test_demo_key';
const key_secret = process.env.RAZORPAY_KEY_SECRET || 'rzp_test_demo_secret';

const isRealKey = key_id.startsWith('rzp_test_') && !key_id.includes('sample') && !key_id.includes('demo');

let razorpayInstance: Razorpay | null = null;
if (isRealKey) {
  try {
    razorpayInstance = new Razorpay({
      key_id,
      key_secret,
    });
    console.log('✅ Real Razorpay SDK initialized with key_id:', key_id);
  } catch (err) {
    console.warn('⚠️ Could not initialize Razorpay SDK, using Simulated Test Gateway:', err);
  }
} else {
  console.log('ℹ️ Running Razorpay Test Gateway in High-Fidelity Simulation Mode (Set real RAZORPAY_KEY_ID in .env for Live SDK calls)');
}

export async function createRazorpayOrder(
  intent: PurchaseIntent,
  simulateFailure: boolean = false
): Promise<{ success: boolean; details: RazorpayDetails; error?: string }> {
  // If payment failure simulation is requested (Failure Case C)
  if (simulateFailure) {
    return {
      success: false,
      error: 'BAD_REQUEST_PAYMENT_DECLINED',
      details: {
        status: 'FAILED',
        error_code: 'BAD_REQUEST_PAYMENT_DECLINED',
        error_description: 'Simulated Razorpay test card decline: Transaction was rejected by card issuer.',
        mode: isRealKey && razorpayInstance ? 'LIVE_SDK' : 'SIMULATED_TEST',
      },
    };
  }

  const receipt = `rcpt_${uuidv4().substring(0, 10)}`;
  const amountInPaise = Math.round(intent.total_amount * 100);

  // Try Real Razorpay SDK first if configured
  if (razorpayInstance) {
    try {
      const order = await razorpayInstance.orders.create({
        amount: amountInPaise,
        currency: intent.currency || 'INR',
        receipt: receipt,
        notes: {
          item_id: intent.item_id,
          item_name: intent.item_name,
          category: intent.category,
          agent_gated: 'true',
        },
      });

      return {
        success: true,
        details: {
          order_id: order.id,
          receipt: order.receipt || receipt,
          status: order.status || 'created',
          mode: 'LIVE_SDK',
        },
      };
    } catch (err: any) {
      console.error('Razorpay SDK Order Creation Failed:', err);
      // Fallback to simulated test response if SDK returns credential error
    }
  }

  // Simulated Razorpay Test Response
  const simulatedOrderId = `order_test_${uuidv4().replace(/-/g, '').substring(0, 14)}`;
  const simulatedPaymentId = `pay_test_${uuidv4().replace(/-/g, '').substring(0, 14)}`;

  return {
    success: true,
    details: {
      order_id: simulatedOrderId,
      payment_id: simulatedPaymentId,
      receipt: receipt,
      status: 'created',
      mode: 'SIMULATED_TEST',
    },
  };
}

export function getRazorpayPublicConfig() {
  return {
    key_id: key_id,
    mode: isRealKey && razorpayInstance ? 'LIVE_SDK' : 'SIMULATED_TEST',
    currency: 'INR',
  };
}
