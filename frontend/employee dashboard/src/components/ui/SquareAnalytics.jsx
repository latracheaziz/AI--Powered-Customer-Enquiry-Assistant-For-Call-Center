import { fourSquareData } from '../../data/dummyData';
import './SquareAnalytics.css';

export default function SquareAnalytics() {
  return (
    <div className="square-analytics-grid">
      {Object.entries(fourSquareData).map(([key, data], i) => (
        <div key={key} className="sq-card" style={{ animationDelay: `${i * 100}ms` }}>
          <div className="sq-label" style={{ color: data.color }}>{data.label} breakdown</div>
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
  );
}
