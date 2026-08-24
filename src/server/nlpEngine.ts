import { PRODUCTS_CATALOG, searchProducts } from './catalog.js';
import { PurchaseIntent, Product } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

export interface ParseResult {
  intentProposal?: PurchaseIntent;
  matchedProduct?: Product;
  replyText: string;
  actionType: 'PROPOSE_ORDER' | 'CATALOG_INFO' | 'GENERAL_QA' | 'UNKNOWN';
}

export function parseUserMessage(userText: string): ParseResult {
  const text = userText.toLowerCase().trim();

  // Extract quantity if specified (e.g. "buy 2 earbuds", "3 desk mats")
  const qtyMatch = text.match(/(\d+)\s*(x|pcs|units|items)?/);
  const quantity = qtyMatch ? parseInt(qtyMatch[1], 10) : 1;

  // Search for matching product in catalog
  let matchedProduct: Product | undefined;

  // Exact ID match or name match
  for (const prod of PRODUCTS_CATALOG) {
    const nameWords = prod.name.toLowerCase().split(' ');
    if (
      text.includes(prod.id) ||
      text.includes(prod.name.toLowerCase()) ||
      nameWords.some((w) => w.length > 3 && text.includes(w))
    ) {
      matchedProduct = prod;
      break;
    }
  }

  // Keywords search if not matched directly
  if (!matchedProduct) {
    if (text.includes('earbud') || text.includes('headphone') || text.includes('audio')) {
      matchedProduct = PRODUCTS_CATALOG.find((p) => p.id === 'prod_earbuds_01');
    } else if (text.includes('laptop') || text.includes('gaming') || text.includes('workstation')) {
      matchedProduct = PRODUCTS_CATALOG.find((p) => p.id === 'prod_laptop_overcap');
    } else if (text.includes('keyboard') || text.includes('cyberpunk') || text.includes('keychron')) {
      matchedProduct = PRODUCTS_CATALOG.find((p) => p.id === 'prod_keyboard_outofstock');
    } else if (text.includes('crypto') || text.includes('voucher') || text.includes('gift card')) {
      matchedProduct = PRODUCTS_CATALOG.find((p) => p.id === 'prod_crypto_restricted');
    } else if (text.includes('mat') || text.includes('desk')) {
      matchedProduct = PRODUCTS_CATALOG.find((p) => p.id === 'prod_deskmat_02');
    } else if (text.includes('api') || text.includes('cloud') || text.includes('developer')) {
      matchedProduct = PRODUCTS_CATALOG.find((p) => p.id === 'prod_cloud_03');
    } else if (text.includes('book') || text.includes('typescript') || text.includes('guide')) {
      matchedProduct = PRODUCTS_CATALOG.find((p) => p.id === 'prod_book_04');
    }
  }

  // If intent to buy/checkout/order is detected & product matched
  const isBuyIntent =
    text.includes('buy') ||
    text.includes('order') ||
    text.includes('checkout') ||
    text.includes('purchase') ||
    text.includes('get') ||
    text.includes('want');

  if (matchedProduct && (isBuyIntent || text.length < 30)) {
    const totalAmount = matchedProduct.price * quantity;
    const confirmationToken = `token_${uuidv4().substring(0, 8)}`;

    const intentProposal: PurchaseIntent = {
      item_id: matchedProduct.id,
      item_name: matchedProduct.name,
      category: matchedProduct.category,
      quantity,
      unit_price: matchedProduct.price,
      total_amount: totalAmount,
      currency: 'INR',
      user_confirmed: false,
      confirmation_token: confirmationToken,
    };

    return {
      actionType: 'PROPOSE_ORDER',
      matchedProduct,
      intentProposal,
      replyText: `I have prepared a purchase proposal for **${quantity}x ${matchedProduct.name}** at **₹${totalAmount.toLocaleString('en-IN')}**.\n\nBefore I submit this to the Razorpay payment gate, our safety protocol requires your explicit confirmation. Please review the details below:`,
    };
  }

  // If catalog inquiry
  if (text.includes('catalog') || text.includes('product') || text.includes('items') || text.includes('show')) {
    const itemsList = PRODUCTS_CATALOG.map((p) => `- **${p.name}** (₹${p.price}) [${p.category}]`).join('\n');
    return {
      actionType: 'CATALOG_INFO',
      replyText: `Here are the available products in our catalog:\n\n${itemsList}\n\nYou can ask me to buy any item (e.g. *"Buy 1 Acoustic Pro Wireless Earbuds"*).`,
    };
  }

  // General commerce query
  return {
    actionType: 'GENERAL_QA',
    replyText: `Hello! I am **RazorGuard AI**, your conversational commerce assistant.\n\nI can help you browse products and check out securely under Razorpay test mode guardrails.\n\n**Try asking:**\n- *"Buy 1 Acoustic Pro Wireless Earbuds"* (₹2,499 - Standard Order)\n- *"Buy 1 Ultra Gaming Laptop"* (₹85,000 - Triggers Over-Cap Guardrail Failure)\n- *"Buy Cyberpunk OLED Keyboard"* (Triggers Out of Stock Failure)\n- *"Buy Anonymous Crypto Voucher"* (Triggers Restricted Category Failure)`,
  };
}
