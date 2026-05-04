import StatCard from '../components/ui/StatCard';
import { employeeMetrics } from '../data/dummyData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  HiOutlinePhone,
  HiOutlineClock,
  HiOutlineChatBubbleBottomCenterText,
  HiOutlineDocumentText,
} from 'react-icons/hi2';

const kpiIcons = [
  HiOutlinePhone,
  HiOutlineClock,
  HiOutlineClock,
  HiOutlineDocumentText,
];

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

      <RevealSection>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          {employeeMetrics.map((stat, i) => {
            const Icon = kpiIcons[i];
            return (
              <StatCard
                key={stat.id}
                title={stat.title}
                value={stat.value}
                change={stat.change}
                color={stat.color}
                icon={Icon}
                delay={i * 60}
              />
            );
          })}
        </div>
      </RevealSection>
      
      {/* Visual placeholder for further tasks or to-do lists */}
      <RevealSection delay={100}>
        <div style={{ 
          marginTop: '20px', padding: '40px', background: 'var(--bg-card)', 
          border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-lg)', 
          textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '14px' 
        }}>
          You're all caught up for today. Keep up the great work!
        </div>
      </RevealSection>
    </div>
  );
}
