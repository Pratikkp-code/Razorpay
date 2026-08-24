import React, { useState, useEffect } from 'react';
import { Header } from './components/Header.js';
import { ChatCheckout } from './components/ChatCheckout.js';
import { ProductCatalog } from './components/ProductCatalog.js';
import { PipelineVisualizer } from './components/PipelineVisualizer.js';
import { AuditDashboard } from './components/AuditDashboard.js';
import { SpecViewer } from './components/SpecViewer.js';
import { GateResult } from '../types/index.js';
import { fetchHealth, fetchAuditLogs, clearAuditLogs } from './services/api.js';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('chat');
  const [sessionSpend, setSessionSpend] = useState<number>(0);
  const [razorpayMode, setRazorpayMode] = useState<string>('SIMULATED_TEST');
  const [lastGateResult, setLastGateResult] = useState<GateResult | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  const syncState = async () => {
    try {
      const health = await fetchHealth();
      setSessionSpend(health.sessionSpend || 0);
      if (health.razorpay?.mode) {
        setRazorpayMode(health.razorpay.mode);
      }
    } catch (err) {
      console.error('Failed to sync system health:', err);
    }
  };

  useEffect(() => {
    syncState();
  }, [refreshTrigger]);

  const handleGateEvaluated = (result: GateResult) => {
    setLastGateResult(result);
    setRefreshTrigger((prev) => prev + 1);
    syncState();
  };

  const handleResetSession = async () => {
    if (window.confirm('Reset session accumulated spend and audit logs?')) {
      await clearAuditLogs();
      setLastGateResult(null);
      setRefreshTrigger((prev) => prev + 1);
      syncState();
    }
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 20px 40px 20px' }}>
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sessionSpend={sessionSpend}
        razorpayMode={razorpayMode}
        onResetLogs={handleResetSession}
      />

      <main>
        {activeTab === 'chat' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
            <ChatCheckout onGateEvaluated={handleGateEvaluated} />
            {lastGateResult && <PipelineVisualizer lastGateResult={lastGateResult} />}
          </div>
        )}

        {activeTab === 'catalog' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
            <ProductCatalog onGateEvaluated={handleGateEvaluated} />
            {lastGateResult && <PipelineVisualizer lastGateResult={lastGateResult} />}
          </div>
        )}

        {activeTab === 'pipeline' && (
          <PipelineVisualizer lastGateResult={lastGateResult} />
        )}

        {activeTab === 'audit' && (
          <AuditDashboard refreshTrigger={refreshTrigger} />
        )}

        {activeTab === 'spec' && <SpecViewer />}
      </main>

      <footer style={{ marginTop: '40px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-dim)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
        RazorGuard AI Commerce — Built for Razorpay AI Buildathon (Track 01: AI Growth & Agentic Commerce)
      </footer>
    </div>
  );
};
