import React from 'react';
import { GateResult } from '../../types/index.js';
import { ArrowRight, CheckCircle2, XCircle, ShieldCheck, Cpu, Database, CreditCard, Lock } from 'lucide-react';

interface PipelineVisualizerProps {
  lastGateResult: GateResult | null;
}

export const PipelineVisualizer: React.FC<PipelineVisualizerProps> = ({ lastGateResult }) => {
  if (!lastGateResult) {
    return (
      <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <ShieldCheck size={48} color="#00c7e6" style={{ margin: '0 auto 12px auto', opacity: 0.7 }} />
        <h3 style={{ color: '#fff', fontSize: '1.1rem', marginBottom: '8px' }}>Guardrail Pipeline Visualizer Ready</h3>
        <p style={{ fontSize: '0.85rem', maxWidth: '480px', margin: '0 auto' }}>
          Execute an order in the Chat Checkout or Product Catalog to watch the step-by-step 5-stage Guardrail Gate evaluation in real-time.
        </p>
      </div>
    );
  }

  const { auditEntry, decision, reasoning, razorpayDetails } = lastGateResult;
  const evalResult = auditEntry.guardrails_evaluated;

  return (
    <div className="glass-panel" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldCheck size={22} color="#00c7e6" /> Live Guardrail Execution Pipeline
        </h3>
        <span
          className={`badge ${
            decision === 'APPROVED' ? 'badge-approved' : decision === 'BLOCKED' ? 'badge-blocked' : 'badge-pending'
          }`}
          style={{ fontSize: '0.8rem', padding: '4px 12px' }}
        >
          DECISION: {decision}
        </span>
      </div>

      {/* 5-Stage Step Diagram */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        {/* Stage 1 */}
        <div className="glass-panel" style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.03)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>STAGE 1</div>
          <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Cpu size={16} color="#00c7e6" /> Intent Parsing
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            {auditEntry.intent.item_name} (×{auditEntry.intent.quantity})
          </div>
          <div className="mono" style={{ fontSize: '0.75rem', color: '#34d399', marginTop: '2px' }}>
            Total: ₹{auditEntry.intent.total_amount.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Stage 2 */}
        <div className="glass-panel" style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.03)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>STAGE 2</div>
          <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Lock size={16} color="#fbbf24" /> Guardrail Gate
          </div>
          <div style={{ fontSize: '0.75rem', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <span style={{ color: evalResult.within_single_order_cap ? '#34d399' : '#f87171' }}>
              Cap ≤ ₹5k: {evalResult.within_single_order_cap ? '✓ Pass' : '✗ Fail'}
            </span>
            <span style={{ color: evalResult.category_allowed ? '#34d399' : '#f87171' }}>
              Category: {evalResult.category_allowed ? '✓ Allowed' : '✗ Blocked'}
            </span>
            <span style={{ color: evalResult.stock_available ? '#34d399' : '#f87171' }}>
              Stock Gate: {evalResult.stock_available ? '✓ In Stock' : '✗ Out of Stock'}
            </span>
          </div>
        </div>

        {/* Stage 3 */}
        <div className="glass-panel" style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.03)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>STAGE 3</div>
          <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} color="#34d399" /> Human Signoff
          </div>
          <div style={{ fontSize: '0.8rem', marginTop: '8px', color: evalResult.user_confirmed ? '#34d399' : '#fbbf24' }}>
            {evalResult.user_confirmed ? '✓ Confirmed by User' : '⏳ Pending User Signoff'}
          </div>
        </div>

        {/* Stage 4 */}
        <div className="glass-panel" style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.03)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>STAGE 4</div>
          <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CreditCard size={16} color="#0c66e4" /> Razorpay Test API
          </div>
          <div className="mono" style={{ fontSize: '0.75rem', marginTop: '8px', color: razorpayDetails?.order_id ? '#34d399' : '#f87171' }}>
            {razorpayDetails?.order_id ? `Order: ${razorpayDetails.order_id}` : 'API Call Blocked'}
          </div>
        </div>

        {/* Stage 5 */}
        <div className="glass-panel" style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.03)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>STAGE 5</div>
          <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Database size={16} color="#a855f7" /> Audit Trail Log
          </div>
          <div className="mono" style={{ fontSize: '0.75rem', marginTop: '8px', color: '#c084fc' }}>
            Log ID: {auditEntry.id}
          </div>
        </div>
      </div>

      {/* Rationale & Explanation Box */}
      <div style={{ background: 'rgba(0, 0, 0, 0.3)', borderRadius: '8px', padding: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 600 }}>
          SYSTEM RATIONALE LOGGED FOR AUDIT TRAIL:
        </div>
        <p style={{ fontSize: '0.9rem', color: '#fff', fontFamily: 'var(--font-mono)' }}>
          {reasoning}
        </p>
      </div>
    </div>
  );
};
