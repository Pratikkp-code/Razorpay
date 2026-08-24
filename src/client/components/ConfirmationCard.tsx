import React from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle2, XCircle, CreditCard, Lock } from 'lucide-react';
import { PurchaseIntent } from '../../types/index.js';

interface ConfirmationCardProps {
  intent: PurchaseIntent;
  onConfirm: (simulateFailure?: boolean) => void;
  onCancel: () => void;
  isLoading: boolean;
}

export const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  intent,
  onConfirm,
  onCancel,
  isLoading,
}) => {
  const isOverCap = intent.total_amount > 5000;

  return (
    <div
      className="glass-panel"
      style={{
        marginTop: '12px',
        padding: '18px',
        borderLeft: isOverCap ? '4px solid var(--accent-red)' : '4px solid var(--accent-blue)',
        background: 'rgba(15, 23, 42, 0.9)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lock size={18} color={isOverCap ? '#ef4444' : '#00c7e6'} />
          <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff' }}>
            Human-in-the-Loop Order Signoff
          </h4>
        </div>
        <span className="badge badge-pending" style={{ fontSize: '0.7rem' }}>
          EXPLICIT CONFIRMATION REQUIRED
        </span>
      </div>

      {/* Summary Box */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.03)',
          borderRadius: '8px',
          padding: '12px 14px',
          marginBottom: '14px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '10px',
          fontSize: '0.85rem',
        }}
      >
        <div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>Item Name</span>
          <strong style={{ color: '#fff' }}>{intent.item_name}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>Category</span>
          <span className="mono" style={{ color: '#00c7e6' }}>{intent.category}</span>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>Quantity x Unit Price</span>
          <span className="mono">{intent.quantity} × ₹{intent.unit_price.toLocaleString('en-IN')}</span>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>Total Purchase Value</span>
          <strong className="mono" style={{ fontSize: '1.05rem', color: isOverCap ? '#f87171' : '#34d399' }}>
            ₹{intent.total_amount.toLocaleString('en-IN')}
          </strong>
        </div>
      </div>

      {/* Guardrails Check Matrix Preview */}
      <div style={{ marginBottom: '16px', fontSize: '0.8rem' }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 500 }}>
          Guardrail Gate Pre-Flight Checks:
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: isOverCap ? '#f87171' : '#34d399' }}>
            {isOverCap ? <XCircle size={14} /> : <CheckCircle2 size={14} />}
            Amount Cap (≤ ₹5,000)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#34d399' }}>
            <CheckCircle2 size={14} /> Category Scope
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#34d399' }}>
            <CheckCircle2 size={14} /> Inventory Gate
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button
          onClick={() => onConfirm(false)}
          disabled={isLoading}
          style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#fff',
            border: 'none',
            padding: '10px 18px',
            borderRadius: '8px',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
            transition: 'all 0.2s',
          }}
        >
          <CreditCard size={16} />
          {isLoading ? 'Executing Gate...' : 'Confirm & Authorize Razorpay Order'}
        </button>

        <button
          onClick={() => onConfirm(true)}
          disabled={isLoading}
          title="Demonstrates Failure Case C (Simulated Razorpay Card Decline)"
          style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#fca5a5',
            padding: '10px 14px',
            borderRadius: '8px',
            fontWeight: 500,
            fontSize: '0.8rem',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <AlertTriangle size={15} />
          Simulate Payment Decline
        </button>

        <button
          onClick={onCancel}
          disabled={isLoading}
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'var(--text-muted)',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.8rem',
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
