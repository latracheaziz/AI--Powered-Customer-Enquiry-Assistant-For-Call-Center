import { useState } from 'react';
import './ChartContainer.css';

export default function ChartContainer({ title, subtitle, tabs, children, action }) {
  const [activeTab, setActiveTab] = useState(tabs?.[0]?.key ?? null);

  return (
    <div className="emp-chart-container">
      <div className="emp-chart-header">
        <div className="emp-chart-header-left">
          {title && <h3 className="emp-chart-title">{title}</h3>}
          {subtitle && <p className="emp-chart-subtitle">{subtitle}</p>}
        </div>
        <div className="emp-chart-header-right">
          {tabs && (
            <div className="emp-chart-tabs">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  className={`emp-chart-tab ${activeTab === t.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
          {action && <div className="emp-chart-action">{action}</div>}
        </div>
      </div>
      <div className="emp-chart-body">
        {typeof children === 'function' ? children(activeTab) : children}
      </div>
    </div>
  );
}
