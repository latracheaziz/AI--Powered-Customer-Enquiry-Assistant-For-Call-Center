import { useState } from 'react';
import './ChartContainer.css';

export default function ChartContainer({ title, subtitle, tabs, children, action }) {
  const [activeTab, setActiveTab] = useState(tabs?.[0]?.key ?? null);

  return (
    <div className="chart-container">
      <div className="chart-header">
        <div className="chart-header-left">
          {title && <h3 className="chart-title">{title}</h3>}
          {subtitle && <p className="chart-subtitle">{subtitle}</p>}
        </div>
        <div className="chart-header-right">
          {tabs && (
            <div className="chart-tabs">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  className={`chart-tab ${activeTab === t.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
          {action && <div className="chart-action">{action}</div>}
        </div>
      </div>
      <div className="chart-body">
        {typeof children === 'function' ? children(activeTab) : children}
      </div>
    </div>
  );
}
