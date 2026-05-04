import { useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import Card from '../components/ui/Card';
import ChartContainer from '../components/ui/ChartContainer';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { revenueData, weeklyActivity, topChannels } from '../data/dummyData';
import './Analytics.css';
import {
  HiOutlineArrowTrendingUp,
  HiOutlineArrowTrendingDown,
} from 'react-icons/hi2';

const channelColumns = [
  { key: 'name',        label: 'Channel' },
  { key: 'sessions',    label: 'Sessions',    render: (v) => v.toLocaleString() },
  { key: 'bounce',      label: 'Bounce Rate' },
  { key: 'conversions', label: 'Conversions', render: (v) => v.toLocaleString() },
  { key: 'revenue',     label: 'Revenue' },
  {
    key: 'trend',
    label: 'Trend',
    render: (v) => (
      <span className={`trend-cell ${v >= 0 ? 'positive' : 'negative'}`}>
        {v >= 0 ? <HiOutlineArrowTrendingUp /> : <HiOutlineArrowTrendingDown />}
        {Math.abs(v)}%
      </span>
    ),
  },
];

const summaryCards = [
  { label: 'Total Sessions',  value: '46,060', sub: '+18.4% vs last month', positive: true },
  { label: 'Total Conversions', value: '3,279', sub: '+11.2% vs last month', positive: true },
  { label: 'Avg Bounce Rate',  value: '35.8%', sub: '-4.1% vs last month',  positive: true },
  { label: 'Total Revenue',    value: '$65,990', sub: '+22.7% vs last month', positive: true },
];

function RevealSection({ children, delay = 0 }) {
  const [ref, visible] = useScrollReveal();
  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export default function Analytics() {
  return (
    <div className="analytics-page">
      <div className="page-header animate-fade-in">
        <div>
          <h1>Analytics</h1>
          <p>Deep-dive performance metrics and channel insights.</p>
        </div>
        <div className="page-header-actions">
          <Button variant="ghost" size="sm">Last 30 Days ▾</Button>
          <Button variant="primary" size="sm">Export CSV</Button>
        </div>
      </div>

      {/* Summary row */}
      <RevealSection>
        <div className="analytics-summary-row">
          {summaryCards.map((c, i) => (
            <div key={i} className="analytics-summary-card" style={{ animationDelay: `${i * 60}ms` }}>
              <span className="asc-label">{c.label}</span>
              <span className="asc-value">{c.value}</span>
              <span className={`asc-sub ${c.positive ? 'positive' : 'negative'}`}>{c.sub}</span>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* Area chart — full width */}
      <RevealSection delay={80}>
        <ChartContainer
          title="Revenue Trend"
          subtitle="12-month area overview with revenue, profit & expenses"
          tabs={[
            { key: 'revenue',  label: 'Revenue' },
            { key: 'profit',   label: 'Profit' },
            { key: 'all',      label: 'All Metrics' },
          ]}
        >
          {(tab) => (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="proGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '13px', color: 'var(--text-primary)' }}
                  formatter={(v) => [`$${v.toLocaleString()}`, undefined]}
                />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>{v}</span>} />
                {(tab === 'revenue' || tab === 'all') && (
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#6366f1" strokeWidth={2.5} fill="url(#revGrad)" dot={false} activeDot={{ r: 5 }} />
                )}
                {(tab === 'profit' || tab === 'all') && (
                  <Area type="monotone" dataKey="profit" name="Profit" stroke="#10b981" strokeWidth={2.5} fill="url(#proGrad)" dot={false} activeDot={{ r: 5 }} />
                )}
                {tab === 'all' && (
                  <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#f59e0b" strokeWidth={2} fill="url(#expGrad)" dot={false} strokeDasharray="5 3" />
                )}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartContainer>
      </RevealSection>

      {/* Bar chart + mini stats row */}
      <RevealSection delay={120}>
        <div className="analytics-mid-row">
          <ChartContainer title="Weekly Sessions" subtitle="Sessions & conversions by day of week">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={weeklyActivity} barGap={4} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '13px', color: 'var(--text-primary)' }} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>{v}</span>} />
                <Bar dataKey="sessions"    name="Sessions"    fill="#6366f1" radius={[4,4,0,0]} />
                <Bar dataKey="conversions" name="Conversions" fill="#06b6d4" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>

          <Card title="Performance KPIs" subtitle="Key ratios this period">
            <div className="perf-kpi-list">
              {[
                { label: 'Click-Through Rate', value: '5.2%',   bar: 52, color: 'var(--color-primary)' },
                { label: 'Cost Per Click',      value: '$0.84',  bar: 34, color: 'var(--color-accent)' },
                { label: 'Return on Ad Spend',  value: '3.8x',   bar: 76, color: 'var(--color-success)' },
                { label: 'Customer Lifetime',   value: '$1,240', bar: 62, color: 'var(--color-warning)' },
                { label: 'Churn Rate',          value: '1.9%',   bar: 19, color: 'var(--color-danger)' },
              ].map((kpi) => (
                <div key={kpi.label} className="perf-kpi-row">
                  <div className="perf-kpi-top">
                    <span className="perf-kpi-label">{kpi.label}</span>
                    <span className="perf-kpi-value" style={{ color: kpi.color }}>{kpi.value}</span>
                  </div>
                  <div className="perf-kpi-bar-track">
                    <div className="perf-kpi-bar-fill" style={{ width: `${kpi.bar}%`, background: kpi.color }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </RevealSection>

      {/* Channel table */}
      <RevealSection delay={160}>
        <Card
          title="Channel Performance"
          subtitle="Breakdown by traffic source"
          action={<Button variant="ghost" size="sm">View Full Report</Button>}
        >
          <DataTable columns={channelColumns} data={topChannels} pageSize={6} />
        </Card>
      </RevealSection>
    </div>
  );
}
