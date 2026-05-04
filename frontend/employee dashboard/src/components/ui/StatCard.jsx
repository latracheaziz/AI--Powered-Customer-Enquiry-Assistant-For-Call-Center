import {
  HiOutlineArrowTrendingUp,
  HiOutlineArrowTrendingDown,
} from 'react-icons/hi2';
import './StatCard.css';

export default function StatCard({
  title,
  value,
  change,
  changeLabel = 'vs last month',
  icon: Icon,
  color = 'primary',
  delay = 0,
}) {
  const isPositive = change >= 0;

  return (
    <div
      className={`stat-card stat-card--${color}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="stat-card-top">
        <div className="stat-card-label">{title}</div>
        {Icon && (
          <div className={`stat-card-icon-wrap stat-card-icon-wrap--${color}`}>
            <Icon />
          </div>
        )}
      </div>
      <div className="stat-card-value">{value}</div>
      <div className={`stat-card-change ${isPositive ? 'positive' : 'negative'}`}>
        {isPositive
          ? <HiOutlineArrowTrendingUp />
          : <HiOutlineArrowTrendingDown />
        }
        <span>{Math.abs(change)}% {changeLabel}</span>
      </div>
      <div className={`stat-card-bar`}>
        <div
          className="stat-card-bar-fill"
          style={{ width: `${Math.min(Math.abs(change) * 4, 100)}%` }}
        />
      </div>
    </div>
  );
}
