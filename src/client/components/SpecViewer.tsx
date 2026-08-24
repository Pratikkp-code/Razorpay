import React, { useState, useEffect } from 'react';
import { fetchSpecDoc } from '../services/api.js';
import { ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';

export const SpecViewer: React.FC = () => {
  const [specText, setSpecText] = useState<string>('Loading Guardrail Specification Document...');

  useEffect(() => {
    fetchSpecDoc().then((text) => setSpecText(text));
  }, []);

  return (
    <div className="glass-panel" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={22} color="#00c7e6" /> Active Guardrail Specification (guardrail_spec.md)
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Written before code implementation. Defines boundary caps, categorization rules, explicit signoff protocol, and audit schema.
          </p>
        </div>
        <span className="badge badge-approved" style={{ fontSize: '0.75rem' }}>
          <CheckCircle2 size={13} /> SPEC ENFORCED BY HARD GATE
        </span>
      </div>

      <pre
        className="mono"
        style={{
          background: 'rgba(0, 0, 0, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '8px',
          padding: '20px',
          color: '#d1d5db',
          fontSize: '0.85rem',
          lineHeight: '1.6',
          whiteSpace: 'pre-wrap',
          maxHeight: '650px',
          overflowY: 'auto',
        }}
      >
        {specText}
      </pre>
    </div>
  );
};
