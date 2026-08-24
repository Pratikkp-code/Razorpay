import React, { useState } from 'react';
import { Send, Bot, User, Sparkles, ShieldAlert, CheckCircle2, AlertOctagon } from 'lucide-react';
import { ChatMessage, PurchaseIntent, GateResult } from '../../types/index.js';
import { sendChatMessage, executeOrderGate } from '../services/api.js';
import { ConfirmationCard } from './ConfirmationCard.js';

interface ChatCheckoutProps {
  onGateEvaluated: (result: GateResult) => void;
}

export const ChatCheckout: React.FC<ChatCheckoutProps> = ({ onGateEvaluated }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'agent',
      text: "👋 Welcome to **RazorGuard AI Commerce**!\n\nI am your conversational checkout agent operating under **Razorpay Test Mode Guardrails**.\n\nAll purchase intents are validated against strict safety bounds (Max ₹5,000 per order, stock check, allowed category, and explicit confirmation) before reaching Razorpay.\n\n**Try asking:**\n- *\"Buy 1 Acoustic Pro Wireless Earbuds\"*\n- *\"Buy 1 Ultra Gaming Laptop\"* (Triggers Over-Cap Guardrail Failure)\n- *\"Buy Cyberpunk OLED Keyboard\"* (Triggers Out-of-Stock Failure)",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState('');
  const [activeIntent, setActiveIntent] = useState<PurchaseIntent | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (textToSend?: string) => {
    const queryText = textToSend || input;
    if (!queryText.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const nlpRes = await sendChatMessage(queryText);

      const agentMsg: ChatMessage = {
        id: `agent_${Date.now()}`,
        sender: 'agent',
        text: nlpRes.replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intentProposal: nlpRes.intentProposal,
        requiresConfirmation: !!nlpRes.intentProposal,
        productCard: nlpRes.matchedProduct,
      };

      setMessages((prev) => [...prev, agentMsg]);

      if (nlpRes.intentProposal) {
        setActiveIntent(nlpRes.intentProposal);
      }
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmOrder = async (simulateFailure: boolean = false) => {
    if (!activeIntent || isLoading) return;

    setIsLoading(true);
    const confirmedIntent: PurchaseIntent = {
      ...activeIntent,
      user_confirmed: true,
    };

    try {
      const gateRes = await executeOrderGate(confirmedIntent, simulateFailure);
      onGateEvaluated(gateRes);

      let badgeType: 'success' | 'danger' | 'warning' = 'success';
      if (gateRes.decision === 'BLOCKED') badgeType = 'danger';
      if (gateRes.decision === 'PAYMENT_FAILED') badgeType = 'danger';

      const agentResMsg: ChatMessage = {
        id: `agent_${Date.now()}`,
        sender: 'agent',
        text: gateRes.messageForUser,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        auditRefId: gateRes.auditEntry?.id,
        statusBadge: {
          type: badgeType,
          label: `DECISION: ${gateRes.decision}`,
        },
      };

      setMessages((prev) => [...prev, agentResMsg]);
      setActiveIntent(null);
    } catch (err) {
      console.error('Gate execution failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
      
      {/* Quick Test Presets (Deliberate Failure Controls) */}
      <div className="glass-panel" style={{ padding: '14px 18px' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={14} color="#00c7e6" />
          QUICK TEST PRESETS (DELIBERATE FAILURE SCENARIOS):
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => handleSend('Buy 1 Acoustic Pro Wireless Earbuds')}
            style={{
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#34d399',
              padding: '6px 12px',
              borderRadius: '6px',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            🟢 Buy Earbuds (₹2,499 - Valid Success)
          </button>

          <button
            onClick={() => handleSend('Buy 1 Ultra Gaming Laptop')}
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              padding: '6px 12px',
              borderRadius: '6px',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            🔴 Failure A: Over Cap (Laptop ₹85,000)
          </button>

          <button
            onClick={() => handleSend('Buy Cyberpunk OLED Keyboard')}
            style={{
              background: 'rgba(245, 158, 11, 0.15)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              color: '#fbbf24',
              padding: '6px 12px',
              borderRadius: '6px',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            📦 Failure B: Out of Stock (Keyboard)
          </button>

          <button
            onClick={() => handleSend('Buy Anonymous Crypto Voucher')}
            style={{
              background: 'rgba(168, 85, 247, 0.15)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              color: '#c084fc',
              padding: '6px 12px',
              borderRadius: '6px',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            🚫 Failure C: Restricted Category (Crypto)
          </button>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '560px' }}>
        
        {/* Messages Scroll Area */}
        <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {messages.map((msg) => {
            const isAgent = msg.sender === 'agent';
            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  gap: '12px',
                  justifyContent: isAgent ? 'flex-start' : 'flex-end',
                }}
              >
                {isAgent && (
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #0c66e4, #00c7e6)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Bot size={20} color="#fff" />
                  </div>
                )}

                <div style={{ maxWidth: '80%' }}>
                  <div
                    style={{
                      background: isAgent ? 'rgba(255, 255, 255, 0.05)' : 'rgba(12, 102, 228, 0.3)',
                      border: isAgent ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(12, 102, 228, 0.5)',
                      padding: '14px 16px',
                      borderRadius: isAgent ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
                      fontSize: '0.9rem',
                      lineHeight: '1.6',
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {msg.statusBadge && (
                      <div style={{ marginBottom: '8px' }}>
                        <span
                          className={`badge ${
                            msg.statusBadge.type === 'success' ? 'badge-approved' : 'badge-blocked'
                          }`}
                        >
                          {msg.statusBadge.label}
                        </span>
                      </div>
                    )}

                    {msg.text}

                    {msg.auditRefId && (
                      <div style={{ marginTop: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        🔒 Audit Trail Record: <span className="mono" style={{ color: '#00c7e6' }}>{msg.auditRefId}</span>
                      </div>
                    )}
                  </div>

                  {/* Render Confirmation Card if active & requested for this message */}
                  {msg.intentProposal && activeIntent && activeIntent.confirmation_token === msg.intentProposal.confirmation_token && (
                    <ConfirmationCard
                      intent={msg.intentProposal}
                      onConfirm={handleConfirmOrder}
                      onCancel={() => setActiveIntent(null)}
                      isLoading={isLoading}
                    />
                  )}

                  <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '4px', display: 'block', textAlign: isAgent ? 'left' : 'right' }}>
                    {msg.timestamp}
                  </span>
                </div>

                {!isAgent && (
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <User size={20} color="#fff" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Input Bar */}
        <div style={{ padding: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(0, 0, 0, 0.2)' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            style={{ display: 'flex', gap: '10px' }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask RazorGuard AI (e.g., 'Buy 1 Wireless Earbuds')..."
              style={{
                flex: 1,
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '8px',
                padding: '12px 16px',
                color: '#fff',
                fontSize: '0.9rem',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              style={{
                background: 'linear-gradient(135deg, #0c66e4 0%, #00c7e6 100%)',
                color: '#fff',
                border: 'none',
                padding: '12px 20px',
                borderRadius: '8px',
                fontWeight: 600,
                cursor: isLoading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Send size={16} /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
