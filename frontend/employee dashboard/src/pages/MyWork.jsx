/**
 * MyWork page — employee's personal KPI stats and daily summary.
 */
import StatCard from '../components/ui/StatCard';
import { employeeMetrics } from '../data/dummyData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  HiOutlinePhone, HiOutlineClock, HiOutlineDocumentText,
} from 'react-icons/hi2';

// One icon per metric card (order matches employeeMetrics array)
const kpiIcons = [HiOutlinePhone, HiOutlineClock, HiOutlineClock, HiOutlineDocumentText];

function RevealSection({ children, delay = 0 }) {
  const [ref, visible] = useScrollReveal();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(24px)',
      transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
    }}>
      {children}
    </div>
  );
}

export default function MyWork() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="page-header animate-fade-in">
        <div>
          <h1>My Work</h1>
          <p>Your personal performance metrics and daily summaries.</p>
        </div>
      </div>

      {/* KPI stat cards */}
      <RevealSection>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          {employeeMetrics.map((stat, i) => (
            <StatCard
              key={stat.id}
              title={stat.title}
              value={stat.value}
              change={stat.change}
              color={stat.color}
              icon={kpiIcons[i]}
              delay={i * 60}
            />
          ))}
        </div>
      </RevealSection>

      {/* Empty state / daily wrap-up message */}
      <RevealSection delay={100}>
        <div style={{
          marginTop: '20px', padding: '40px',
          background: 'var(--bg-card)',
          border: '1px dashed var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '14px',
        }}>
          You're all caught up for today. Keep up the great work!
        </div>
      </RevealSection>
    </div>
  );
}
