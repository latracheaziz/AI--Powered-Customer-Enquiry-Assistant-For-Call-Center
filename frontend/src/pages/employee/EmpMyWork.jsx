import { useState, useEffect, useMemo } from 'react';
import EmpStatCard from '../../components/ui/EmpStatCard';
import { callsAPI } from '../../services/api';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import {
  HiOutlinePhone, HiOutlineClock, HiOutlineCheckCircle, HiOutlineStar,
} from 'react-icons/hi2';
import {
  ChevronDown, ChevronUp, Brain, ThumbsUp, AlertTriangle,
  Lightbulb, FileText, Clock, MessageSquare,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Star Rating ─────────────────────────────────────────
function StarRow({ rating, size = 14 }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} width={size} height={size} viewBox="0 0 20 20" fill={s <= rating ? '#f59e0b' : 'none'}
          stroke={s <= rating ? '#f59e0b' : 'var(--border-color)'} strokeWidth="1.5">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

// ─── Status Badge ────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    Completed: { bg: 'rgba(16,185,129,0.12)', color: '#10b981', label: 'Completed' },
    Pending:   { bg: 'rgba(99,102,241,0.12)',  color: '#6366f1', label: 'AI Processing' },
    Failed:    { bg: 'rgba(239,68,68,0.12)',   color: '#ef4444', label: 'Failed' },
  };
  const s = map[status] || map.Pending;
  return (
    <span style={{
      background: s.bg, color: s.color,
      fontWeight: 700, fontSize: 11, letterSpacing: '0.05em',
      padding: '3px 10px', borderRadius: 99, border: `1px solid ${s.color}33`,
    }}>
      {s.label}
    </span>
  );
}

// ─── Single Call Row ─────────────────────────────────────
function CallRow({ call, index }) {
  const [open, setOpen] = useState(false);
  const score = (call.rating || 0) * 20;
  const scoreColor = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--glass-border)',
        borderRadius: 14,
        overflow: 'hidden',
        marginBottom: 10,
      }}
    >
      {/* ── Header ── */}
      <div
        onClick={() => call.status === 'Completed' && setOpen(!open)}
        style={{
          display: 'flex', alignItems: 'center', gap: 16,
          padding: '14px 20px',
          cursor: call.status === 'Completed' ? 'pointer' : 'default',
        }}
      >
        {/* Icon */}
        <div style={{
          width: 38, height: 38, borderRadius: '50%',
          background: 'var(--brand-500, #6366f1)1a',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          backgroundColor: 'rgba(99,102,241,0.1)',
        }}>
          <MessageSquare size={16} color="var(--brand-500, #6366f1)" />
        </div>

        {/* Call info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
              Call with {call.visitor_name || 'Customer'}
            </span>
            <StatusBadge status={call.status} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 3 }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={11} /> {call.duration || 'N/A'}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {new Date(call.created_at).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Rating + Score */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
          {call.status === 'Completed' ? (
            <>
              <StarRow rating={call.rating || 0} />
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: scoreColor }}>{score}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>/100</span>
              </div>
            </>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>
              {call.status === 'Pending' ? 'Awaiting AI...' : 'No rating'}
            </span>
          )}
        </div>

        {/* Expand chevron */}
        {call.status === 'Completed' && (
          <div style={{ marginLeft: 8, color: 'var(--text-muted)', flexShrink: 0 }}>
            {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>
        )}
      </div>

      {/* ── Expanded AI Details ── */}
      <AnimatePresence>
        {open && call.status === 'Completed' && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            style={{ overflow: 'hidden', borderTop: '1px solid var(--glass-border)', background: 'var(--surface-50)' }}
          >
            <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {/* Transcript */}
              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-secondary)', marginBottom: 8 }}>
                  <FileText size={13} /> Transcript
                </h4>
                <div style={{
                  background: 'rgba(0,0,0,0.04)', border: '1px solid var(--border-subtle)',
                  borderRadius: 10, padding: '12px 14px', fontSize: 13, lineHeight: 1.6,
                  maxHeight: 180, overflowY: 'auto', color: '#111', whiteSpace: 'pre-wrap',
                }}>
                  {call.transcript || 'No transcript available.'}
                </div>
              </div>

              {/* AI Insights */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Explanation */}
                <div>
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.07em', color: '#6366f1', marginBottom: 6 }}>
                    <Brain size={13} /> Why this rating?
                  </h4>
                  <p style={{
                    fontSize: 12, lineHeight: 1.6, padding: '10px 12px',
                    borderRadius: 8, background: 'rgba(99,102,241,0.06)',
                    border: '1px solid rgba(99,102,241,0.15)', color: '#111',
                  }}>
                    {call.explanation || '—'}
                  </p>
                </div>

                {/* Strengths & Weaknesses */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {/* Strengths */}
                  <div>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.07em', color: '#10b981', marginBottom: 6 }}>
                      <ThumbsUp size={11} /> Strengths
                    </h4>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {call.strengths?.length > 0 ? call.strengths.map((s, i) => (
                        <li key={i} style={{
                          fontSize: 11, padding: '5px 8px', borderRadius: 6,
                          background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)',
                          color: '#111',
                        }}>{s}</li>
                      )) : <li style={{ fontSize: 11, color: '#555' }}>None detected.</li>}
                    </ul>
                  </div>
                  {/* Weaknesses */}
                  <div>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.07em', color: '#ef4444', marginBottom: 6 }}>
                      <AlertTriangle size={11} /> Weaknesses
                    </h4>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {call.weaknesses?.length > 0 ? call.weaknesses.map((w, i) => (
                        <li key={i} style={{
                          fontSize: 11, padding: '5px 8px', borderRadius: 6,
                          background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)',
                          color: '#111',
                        }}>{w}</li>
                      )) : <li style={{ fontSize: 11, color: '#555' }}>None detected.</li>}
                    </ul>
                  </div>
                </div>

                {/* Suggestions */}
                {call.suggestions?.length > 0 && (
                  <div>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.07em', color: '#f59e0b', marginBottom: 6 }}>
                      <Lightbulb size={11} /> Suggestions
                    </h4>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {call.suggestions.map((s, i) => (
                        <li key={i} style={{
                          fontSize: 11, padding: '5px 8px', borderRadius: 6,
                          background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)',
                          color: '#111',
                          display: 'flex', gap: 6, alignItems: 'flex-start',
                        }}>
                          <span style={{ color: '#f59e0b', fontWeight: 900 }}>•</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Reveal wrapper ──────────────────────────────────────
function RevealSection({ children, delay = 0 }) {
  const [ref, visible] = useScrollReveal();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(24px)',
      transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
    }}>{children}</div>
  );
}

// ─── Main Page ───────────────────────────────────────────
export default function EmpMyWork() {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All'); // All | Completed | Pending | Failed

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await callsAPI.getMyHistory();
        // Sort newest first
        setCalls([...data].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
      } catch (err) {
        console.error('Failed to fetch history', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const stats = useMemo(() => {
    const total = calls.length;
    const completed = calls.filter(c => c.status === 'Completed').length;
    const pending = calls.filter(c => c.status === 'Pending').length;
    const ratedCalls = calls.filter(c => c.rating > 0);
    const avgRating = ratedCalls.length > 0
      ? (ratedCalls.reduce((acc, c) => acc + c.rating, 0) / ratedCalls.length).toFixed(1)
      : '0.0';
    return [
      { id: 1, title: 'Total Calls', value: total, color: 'primary', icon: HiOutlinePhone },
      { id: 2, title: 'Completed', value: completed, color: 'success', icon: HiOutlineCheckCircle },
      { id: 3, title: 'Avg Rating', value: `${avgRating}/5`, color: 'warning', icon: HiOutlineStar },
      { id: 4, title: 'Pending AI', value: pending, color: 'accent', icon: HiOutlineClock },
    ];
  }, [calls]);

  const filtered = useMemo(() =>
    filter === 'All' ? calls : calls.filter(c => c.status === filter),
    [calls, filter]
  );

  const FILTERS = ['All', 'Completed', 'Pending', 'Failed'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="page-header animate-fade-in">
        <div>
          <h1>My Work</h1>
          <p>Your personal performance metrics and full call history.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <RevealSection>
        {loading ? (
          <div className="p-8 text-center text-[var(--text-muted)]">Loading metrics...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
            {stats.map((stat, i) => (
              <EmpStatCard key={stat.id} title={stat.title} value={stat.value}
                color={stat.color} icon={stat.icon} delay={i * 60} />
            ))}
          </div>
        )}
      </RevealSection>

      {/* Call History */}
      <RevealSection delay={100}>
        <div style={{
          background: 'var(--emp-bg-card, var(--glass-bg))',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-lg, 16px)',
          overflow: 'hidden',
        }}>
          {/* Table Header */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '18px 24px', borderBottom: '1px solid var(--glass-border)',
          }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                Call History
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '2px 0 0' }}>
                {filtered.length} record{filtered.length !== 1 ? 's' : ''} — click a completed call to see AI insights
              </p>
            </div>

            {/* Filter pills */}
            <div style={{ display: 'flex', gap: 6 }}>
              {FILTERS.map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{
                  fontSize: 12, fontWeight: 600, padding: '5px 14px', borderRadius: 99, border: 'none',
                  cursor: 'pointer', transition: 'all 0.18s',
                  background: filter === f ? 'var(--brand-500, #6366f1)' : 'var(--surface-100, rgba(99,102,241,0.08))',
                  color: filter === f ? '#fff' : 'var(--text-secondary)',
                }}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Rows */}
          <div style={{ padding: 16 }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 14 }}>
                Loading call history...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 14 }}>
                No calls found. Start your first call from the <strong>Live Call</strong> page.
              </div>
            ) : (
              filtered.map((call, i) => <CallRow key={call.id} call={call} index={i} />)
            )}
          </div>
        </div>
      </RevealSection>
    </div>
  );
}
