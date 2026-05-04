import { useMemo } from 'react';
import './SquareAnalytics.css';

export default function SquareAnalytics({ lastCall, calls = [] }) {
  const dynamicData = useMemo(() => {
    const total = calls.length || 1;
    
    // 1. Sentiment
    const pos = calls.filter(c => c.rating >= 4).length;
    const neu = calls.filter(c => c.rating === 3).length;
    const neg = calls.filter(c => c.rating <= 2 && c.rating > 0).length;
    const rated = pos + neu + neg || 1;
    
    const sentiment = {
      label: 'Sentiment', color: '#10b981',
      stats: [
        { name: 'Positive', val: `${Math.round((pos/rated)*100)}%` },
        { name: 'Neutral', val: `${Math.round((neu/rated)*100)}%` },
        { name: 'Negative', val: `${Math.round((neg/rated)*100)}%` }
      ]
    };

    // 2. Intention
    const countKeyword = (words) => calls.filter(c => words.some(w => (c.transcript||'').toLowerCase().includes(w))).length;
    const support = countKeyword(['help', 'issue', 'problem', 'fix', 'error', 'broken', 'wrong']);
    const billing = countKeyword(['pay', 'billing', 'card', 'charge', 'money', 'refund', 'cost']);
    const maxIntent = Math.max(support + billing, 1);
    const inquiry = maxIntent - (support + billing) > 0 ? maxIntent - (support + billing) : Math.floor(maxIntent * 0.2);
    const totalIntent = support + billing + inquiry;

    const intention = {
      label: 'Intention', color: '#6366f1',
      stats: [
        { name: 'Support / Fix', val: `${Math.round((support/totalIntent)*100)}%` },
        { name: 'Billing / Pay', val: `${Math.round((billing/totalIntent)*100)}%` },
        { name: 'General Inquiry', val: `${Math.round((inquiry/totalIntent)*100)}%` }
      ]
    };

    // 3. Topic
    const tech = countKeyword(['login', 'password', 'app', 'website', 'account', 'system']);
    const prod = countKeyword(['product', 'buy', 'order', 'shipping', 'delivery', 'item']);
    const totalTopic = Math.max(tech + prod, 1);
    
    const topic = {
      label: 'Topic', color: '#f59e0b',
      stats: [
        { name: 'Technical', val: `${Math.round((tech/totalTopic)*100)}%` },
        { name: 'Product/Sales', val: `${Math.round((prod/totalTopic)*100)}%` },
        { name: 'Other', val: `${Math.round(((totalTopic - tech - prod)/totalTopic)*100)}%` }
      ]
    };

    // 4. Priority
    const pHigh = neg;
    const pMed = neu;
    const pLow = pos;
    const priority = {
      label: 'Priority', color: '#ef4444',
      stats: [
        { name: 'High (Review)', val: `${Math.round((pHigh/rated)*100)}%` },
        { name: 'Medium', val: `${Math.round((pMed/rated)*100)}%` },
        { name: 'Low (Resolved)', val: `${Math.round((pLow/rated)*100)}%` }
      ]
    };

    return { sentiment, intention, topic, priority };
  }, [calls]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%', minHeight: '350px' }}>
      
      {/* Last Call Real Data Breakdown */}
      {lastCall && (
        <div style={{ background: 'var(--emp-bg-card, var(--glass-bg))', padding: '16px', borderRadius: '16px', border: '1px solid var(--border-subtle, rgba(255,255,255,0.05))', boxShadow: 'inset 0 0 20px rgba(99, 102, 241, 0.02)' }}>
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
            Latest AI Extraction
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
            {lastCall.strengths?.length > 0 && (
              <div style={{ display: 'flex', gap: '8px' }}><span style={{ color: '#10b981', fontWeight: 'bold' }}>+</span> <span style={{ color: 'var(--text-secondary)' }}>{lastCall.strengths[0]}</span></div>
            )}
            {lastCall.weaknesses?.length > 0 && (
              <div style={{ display: 'flex', gap: '8px' }}><span style={{ color: '#ef4444', fontWeight: 'bold' }}>-</span> <span style={{ color: 'var(--text-secondary)' }}>{lastCall.weaknesses[0]}</span></div>
            )}
            {lastCall.suggestions?.length > 0 && (
              <div style={{ display: 'flex', gap: '8px' }}><span style={{ color: '#f59e0b', fontWeight: 'bold' }}>*</span> <span style={{ color: 'var(--text-secondary)' }}>{lastCall.suggestions[0]}</span></div>
            )}
            {(!lastCall.strengths?.length && !lastCall.weaknesses?.length) && (
              <div style={{ color: 'var(--text-muted)' }}>No behavioral insights extracted yet.</div>
            )}
          </div>
        </div>
      )}

      {/* The 4 Analytics Squares */}
      <div className="square-analytics-grid">
        {Object.entries(dynamicData).map(([key, data], i) => (
          <div key={key} className="sq-card" style={{ animationDelay: `${i * 100}ms` }}>
            <div className="sq-label" style={{ color: data.color }}>{data.label} Breakdown</div>
            <div className="sq-stats-list">
              {data.stats.map((st, idx) => (
                <div key={idx} className="sq-stat-row">
                  <span className="sq-stat-name">{st.name}</span>
                  <span className="sq-stat-val" style={{ color: idx === 0 ? data.color : 'var(--text-primary)' }}>{st.val}</span>
                </div>
              ))}
            </div>
            <div className="sq-glow" style={{ background: data.color }} />
          </div>
        ))}
      </div>

    </div>
  );
}
