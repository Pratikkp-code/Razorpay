import React from 'react';
import { ShieldCheck, Cpu, CreditCard, Activity, RefreshCw } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  sessionSpend: number;
  razorpayMode: string;
  onResetLogs: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  sessionSpend,
  razorpayMode,
  onResetLogs,
}) => {
  return (
    <header className="glass-panel" style={{ borderRadius: '0 0 16px 16px', borderTop: 'none', padding: '16px 24px', marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        
        {/* Brand & Track Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #0c66e4 0%, #00c7e6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(12, 102, 228, 0.4)',
            }}
          >
            <ShieldCheck size={26} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em', color: '#fff' }}>
                RazorGuard <span style={{ color: '#00c7e6' }}>AI</span>
              </h1>
              <span className="badge badge-approved" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                <span className="live-dot" /> HARD GATED GATEWAY
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Razorpay AI Buildathon — Track 01 (Agentic Commerce)
            </p>
          </div>
        </div>

        {/* Live System Metrics */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div className="glass-panel" style={{ padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.825rem' }}>
            <CreditCard size={15} color="#00c7e6" />
            <span style={{ color: 'var(--text-muted)' }}>Gateway:</span>
            <span className="mono" style={{ fontWeight: 600, color: '#34d399' }}>
              {razorpayMode === 'LIVE_SDK' ? 'Razorpay SDK (Test Mode)' : 'Razorpay Gateway Sim'}
            </span>
          </div>

          <div className="glass-panel" style={{ padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.825rem' }}>
            <Activity size={15} color="#fbbf24" />
            <span style={{ color: 'var(--text-muted)' }}>Session Spend:</span>
            <span className="mono" style={{ fontWeight: 700, color: sessionSpend > 10000 ? '#f87171' : '#34d399' }}>
              ₹{sessionSpend.toLocaleString('en-IN')} / ₹15,000
            </span>
          </div>

          <button
            onClick={onResetLogs}
            title="Reset Audit Logs & Session Spend"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'var(--text-muted)',
              padding: '8px 12px',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
              transition: 'all 0.2s',
            }}
          >
            <RefreshCw size={14} /> Reset Session
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav style={{ display: 'flex', gap: '8px', marginTop: '20px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px', overflowX: 'auto' }}>
        {[
          { id: 'chat', label: 'Conversational Checkout', icon: Cpu },
          { id: 'catalog', label: 'Product Catalog', icon: CreditCard },
          { id: 'pipeline', label: 'Guardrail Pipeline', icon: ShieldCheck },
          { id: 'audit', label: 'Audit Trail & Logs', icon: Activity },
          { id: 'spec', label: 'Guardrail Spec Doc', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: isActive ? 'rgba(12, 102, 228, 0.25)' : 'transparent',
                color: isActive ? '#fff' : 'var(--text-muted)',
                border: isActive ? '1px solid rgba(12, 102, 228, 0.5)' : '1px solid transparent',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 400,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
              }}
            >
              <Icon size={16} color={isActive ? '#00c7e6' : 'currentColor'} />
              {tab.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
