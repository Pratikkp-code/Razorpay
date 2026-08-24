import React, { useState, useEffect } from 'react';
import { AuditLogEntry } from '../../types/index.js';
import { fetchAuditLogs, clearAuditLogs } from '../services/api.js';
import { Activity, ShieldCheck, Search, Trash2, ChevronRight, CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react';

interface AuditDashboardProps {
  refreshTrigger?: number;
}

export const AuditDashboard: React.FC<AuditDashboardProps> = ({ refreshTrigger }) => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [filterDecision, setFilterDecision] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAuditLogs(filterDecision);
      setLogs(data.logs);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [filterDecision, refreshTrigger]);

  const handleClear = async () => {
    if (window.confirm('Clear all recorded audit logs?')) {
      await clearAuditLogs();
      loadLogs();
      setSelectedLog(null);
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      log.id.toLowerCase().includes(q) ||
      log.reasoning.toLowerCase().includes(q) ||
      log.intent.item_name.toLowerCase().includes(q) ||
      log.action_taken.toLowerCase().includes(q) ||
      (log.razorpay_details?.order_id && log.razorpay_details.order_id.toLowerCase().includes(q))
    );
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: selectedLog ? '1fr 400px' : '1fr', gap: '20px' }}>
      
      {/* Audit Log Table Container */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        
        {/* Top Controls Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Activity size={22} color="#00c7e6" /> Audit Trail & System Log Viewer
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Immutable record of every money-moving intent and Guardrail Gate decision.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* Decision Filter Tabs */}
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '8px', display: 'flex', gap: '4px' }}>
              {['ALL', 'APPROVED', 'BLOCKED', 'PAYMENT_FAILED'].map((dec) => (
                <button
                  key={dec}
                  onClick={() => setFilterDecision(dec)}
                  style={{
                    background: filterDecision === dec ? 'rgba(12, 102, 228, 0.4)' : 'transparent',
                    color: filterDecision === dec ? '#fff' : 'var(--text-muted)',
                    border: 'none',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {dec}
                </button>
              ))}
            </div>

            <button
              onClick={handleClear}
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#f87171',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '0.75rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Trash2 size={13} /> Clear
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div style={{ marginBottom: '16px', position: 'relative' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Log ID, Item Name, Order ID, or Rationale..."
            style={{
              width: '100%',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              padding: '10px 14px 10px 38px',
              color: '#fff',
              fontSize: '0.85rem',
              outline: 'none',
            }}
          />
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                <th style={{ padding: '10px 12px' }}>TIMESTAMP</th>
                <th style={{ padding: '10px 12px' }}>LOG ID</th>
                <th style={{ padding: '10px 12px' }}>DECISION</th>
                <th style={{ padding: '10px 12px' }}>ITEM & AMOUNT</th>
                <th style={{ padding: '10px 12px' }}>ACTION TAKEN</th>
                <th style={{ padding: '10px 12px' }}>RAZORPAY ORDER</th>
                <th style={{ padding: '10px 12px', textAlign: 'right' }}>DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No audit records found. Execute an order to generate audit logs!
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isSelected = selectedLog?.id === log.id;
                  let badgeClass = 'badge-approved';
                  if (log.decision === 'BLOCKED') badgeClass = 'badge-blocked';
                  if (log.decision === 'PAYMENT_FAILED') badgeClass = 'badge-failed';
                  if (log.decision === 'PENDING_CONFIRMATION') badgeClass = 'badge-pending';

                  return (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      style={{
                        borderBottom: '1px solid rgba(255,255,255,0.05)',
                        background: isSelected ? 'rgba(12, 102, 228, 0.15)' : 'transparent',
                        cursor: 'pointer',
                        transition: 'background 0.15s',
                      }}
                    >
                      <td style={{ padding: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap', fontSize: '0.75rem' }}>
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="mono" style={{ padding: '12px', color: '#00c7e6', fontWeight: 600 }}>
                        {log.id}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span className={`badge ${badgeClass}`}>{log.decision}</span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ color: '#fff', fontWeight: 500 }}>{log.intent.item_name}</div>
                        <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          ₹{log.intent.total_amount.toLocaleString('en-IN')} [{log.intent.category}]
                        </div>
                      </td>
                      <td className="mono" style={{ padding: '12px', fontSize: '0.75rem', color: 'var(--text-main)' }}>
                        {log.action_taken}
                      </td>
                      <td className="mono" style={{ padding: '12px', fontSize: '0.75rem', color: log.razorpay_details?.order_id ? '#34d399' : 'var(--text-dim)' }}>
                        {log.razorpay_details?.order_id || 'N/A'}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <ChevronRight size={16} color="var(--text-muted)" />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Log Inspector Drawer */}
      {selectedLog && (
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Audit Inspector</h4>
            <button
              onClick={() => setSelectedLog(null)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>

          <div style={{ fontSize: '0.8rem' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '2px' }}>Log Identifier</div>
            <div className="mono" style={{ color: '#00c7e6', fontWeight: 600 }}>{selectedLog.id}</div>
          </div>

          <div style={{ fontSize: '0.8rem' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>System Rationale</div>
            <div style={{ background: 'rgba(0,0,0,0.4)', padding: '10px', borderRadius: '6px', color: '#fff', fontSize: '0.8rem' }}>
              {selectedLog.reasoning}
            </div>
          </div>

          <div style={{ fontSize: '0.8rem' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Guardrail Evaluation Matrix</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {Object.entries(selectedLog.guardrails_evaluated).map(([key, val]) => {
                if (key === 'reasons') return null;
                const passed = Boolean(val);
                return (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 8px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px' }}>
                    <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{key}</span>
                    <span style={{ color: passed ? '#34d399' : '#f87171', fontWeight: 600 }}>
                      {passed ? '✓ PASS' : '✗ FAIL'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ fontSize: '0.8rem' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Raw Payload JSON</div>
            <pre
              className="mono"
              style={{
                background: 'rgba(0,0,0,0.5)',
                padding: '12px',
                borderRadius: '6px',
                fontSize: '0.7rem',
                color: '#a7f3d0',
                maxHeight: '220px',
                overflow: 'auto',
              }}
            >
              {JSON.stringify(selectedLog, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
