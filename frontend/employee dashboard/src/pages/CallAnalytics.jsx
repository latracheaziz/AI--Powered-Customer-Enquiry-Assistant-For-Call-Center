/**
 * CallAnalytics page — charts and table for call volume, sentiment, and topics.
 *
 * Sections:
 *   1. Daily Call Trends (LineChart)
 *   2. Global Sentiment (PieChart)
 *   3. Topics Breakdown (horizontal BarChart)
 *   4. Recent Live Calls (DataTable)
 */
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import Card           from '../components/ui/Card';
import ChartContainer from '../components/ui/ChartContainer';
import DataTable      from '../components/ui/DataTable';
import Badge          from '../components/ui/Badge';
import Button         from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { callTrends, sentimentDistribution, topicsBreakdown, recentCallsData } from '../data/dummyData';
import './CallAnalytics.css';

// Maps call outcome to Badge variant
const STATUS_VARIANT = { Resolved: 'success', Pending: 'warning', Dropped: 'danger' };

// Table column definitions for recent calls
const callColumns = [
  { key: 'agent',    label: 'Agent',    width: '160px' },
  { key: 'duration', label: 'Duration', width: '100px' },
  {
    key: 'outcome',
    label: 'Outcome',
    width: '120px',
    render: (val) => <Badge variant={STATUS_VARIANT[val] ?? 'neutral'} dot>{val}</Badge>,
  },
  { key: 'notes', label: 'Notes' },
];

// Reusable custom tooltip for all charts
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip-label">{label}</span>
      {payload.map((p) => (
        <div key={p.dataKey} className="chart-tooltip-row" style={{ color: p.color }}>
          <span className="chart-tooltip-swatch" style={{ background: p.color }} />
          <span>{p.name ?? p.dataKey}:</span>
          <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
}

// Wraps children in a scroll-reveal animation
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

export default function CallAnalytics() {
  return (
    <div className="call-analytics-page">
      <div className="page-header animate-fade-in">
        <div>
          <h1>Call Analytics</h1>
          <p>Deep-dive volume, sentiment, and topic metrics.</p>
        </div>
        <Button variant="primary" size="sm">Export Report</Button>
      </div>

      {/* Row 1: Line chart + Pie chart */}
      <RevealSection>
        <div className="analytics-charts-row">
          <ChartContainer title="Daily Call Trends" subtitle="Volume vs dropped over the day">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={callTrends} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="calls"   name="Total Calls" stroke="#6366f1" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="dropped" name="Dropped"     stroke="#ef4444" strokeWidth={2.5} strokeDasharray="5 5" dot={false} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>

          <ChartContainer title="Global Sentiment" subtitle="Customer reaction analysis">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={sentimentDistribution}
                  cx="50%" cy="50%"
                  innerRadius={65} outerRadius={100}
                  paddingAngle={4} dataKey="value" strokeWidth={0}
                >
                  {sentimentDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name]}
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '13px', color: 'var(--text-primary)' }}
                />
                <Legend iconType="circle" iconSize={8} formatter={(value) => (
                  <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>{value}</span>
                )} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </RevealSection>

      {/* Row 2: Horizontal bar chart for topics */}
      <RevealSection delay={80}>
        <div className="analytics-second-row">
          <ChartContainer title="Topics Breakdown" subtitle="Distribution of support issues">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={topicsBreakdown} margin={{ top: 4, right: 8, left: -20, bottom: 0 }} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="topic" type="category" tick={{ fontSize: 12, fill: 'var(--text-secondary)', fontWeight: 600 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Tickets" fill="#06b6d4" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </RevealSection>

      {/* Row 3: Recent calls table */}
      <RevealSection delay={160}>
        <Card title="Recent Live Calls" subtitle="Feed covering agent interactions and final outcomes">
          <DataTable columns={callColumns} data={recentCallsData} pageSize={5} />
        </Card>
      </RevealSection>
    </div>
  );
}
