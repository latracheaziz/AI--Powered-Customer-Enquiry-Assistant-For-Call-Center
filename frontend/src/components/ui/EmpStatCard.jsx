import { HiOutlineArrowTrendingUp, HiOutlineArrowTrendingDown } from 'react-icons/hi2';
import './EmpStatCard.css';

export default function EmpStatCard({ title, value, change, changeLabel = 'vs last month', icon: Icon, color = 'primary', delay = 0 }) {
  const hasChange = typeof change === 'number' && !isNaN(change);
  const isPositive = hasChange && change >= 0;
  
  return (
    <div className={`emp-stat-card emp-stat-card--${color}`} style={{ animationDelay: `${delay}ms` }}>
      <div className="emp-stat-card-top">
        <div className="emp-stat-card-label">{title}</div>
        {Icon && (
          <div className={`emp-stat-card-icon-wrap emp-stat-card-icon-wrap--${color}`}><Icon /></div>
        )}
      </div>
      <div className="emp-stat-card-value">{value}</div>
      {hasChange && (
        <>
          <div className={`emp-stat-card-change ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? <HiOutlineArrowTrendingUp /> : <HiOutlineArrowTrendingDown />}
            <span>{Math.abs(change)}% {changeLabel}</span>
          </div>
          <div className="emp-stat-card-bar">
            <div className="emp-stat-card-bar-fill" style={{ width: `${Math.min(Math.abs(change) * 4, 100)}%` }} />
          </div>
        </>
      )}
    </div>
  );
}
