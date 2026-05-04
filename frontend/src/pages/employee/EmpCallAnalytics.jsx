import { useMemo, useState, useEffect } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
} from 'recharts';
import ChartContainer from '../../components/ui/ChartContainer';
import DataTable from '../../components/ui/DataTable';
import UICard from '../../components/ui/UICard';
import Badge from '../../components/ui/Badge';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { callsAPI } from '../../services/api';
import './EmpCallAnalytics.css';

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

const outcomeBadge = {
  Completed: 'success', Pending: 'warning', Failed: 'danger',
};

const columns = [
  { key: 'id', label: 'ID', width: '80px' },
  { key: 'duration', label: 'Duration', width: '100px' },
  { key: 'status', label: 'Status', width: '110px', render: (val) => <Badge variant={outcomeBadge[val] || 'neutral'} size="sm">{val}</Badge> },
  { key: 'rating', label: 'Rating', width: '100px', render: (val) => val ? `${val}/5` : 'N/A' },
  { key: 'explanation', label: 'Insight', render: (val) => <span className="truncate block max-w-[200px]">{val || '...'}</span> },
];

export default function EmpCallAnalytics() {
  const [liveCalls, setLiveCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCalls = async () => {
      try {
        const { data } = await callsAPI.getMyHistory();
        setLiveCalls(data);
      } catch (err) {
        console.error("Failed to load history", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCalls();
  }, []);
  const sentimentData = useMemo(() => {
    const counts = { Positive: 0, Neutral: 0, Negative: 0 };
    liveCalls.forEach(c => {
      if (!c.rating) return;
      if (c.rating >= 4) counts.Positive++;
      else if (c.rating === 3) counts.Neutral++;
      else counts.Negative++;
    });
    return [
      { name: 'Positive', value: counts.Positive, color: '#10b981' },
      { name: 'Neutral', value: counts.Neutral, color: '#f59e0b' },
      { name: 'Negative', value: counts.Negative, color: '#ef4444' },
    ];
  }, [liveCalls]);

  const trendsData = useMemo(() => {
    // Basic day grouping
    const daily = {};
    liveCalls.forEach(c => {
      const date = new Date(c.created_at).toLocaleDateString();
      daily[date] = (daily[date] || 0) + 1;
    });
    return Object.entries(daily).map(([time, calls]) => ({ time, calls })).slice(-7);
  }, [liveCalls]);

  return (
    <div className="emp-call-page">
      <div className="page-header animate-fade-in">
        <div>
          <h1>Call Analytics</h1>
          <p>Comprehensive call performance breakdown with AI-generated insights.</p>
        </div>
      </div>

      <RevealSection>
        <div className="emp-charts-row">
          <ChartContainer title="Call Volume Trend" subtitle="Daily call activity history">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={trendsData}>
                <defs>
                  <linearGradient id="callGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle, rgba(0,0,0,0.06))" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'var(--text-muted, var(--text-secondary))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted, var(--text-secondary))' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--emp-bg-card, var(--glass-bg))', border: '1px solid var(--border-color)', borderRadius: '10px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="calls" stroke="#6366f1" fill="url(#callGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>

          <div className="emp-charts-side">
            <ChartContainer title="Sentiment" subtitle="Distribution by Rating">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={sentimentData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={4} animationDuration={800}>
                    {sentimentData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--emp-bg-card, var(--glass-bg))', border: '1px solid var(--border-color)', borderRadius: '10px', fontSize: '12px' }} />
                  <Legend formatter={(val) => <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{val}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>

            <ChartContainer title="Recent Status" subtitle="AI Processing Queue">
              <div className="flex flex-col gap-2 p-2">
                 <div className="flex justify-between text-xs">
                    <span style={{color: 'var(--text-secondary)'}}>Processed</span>
                    <span className="font-bold text-success">{liveCalls.filter(c => c.status === 'Completed').length}</span>
                 </div>
                 <div className="flex justify-between text-xs">
                    <span style={{color: 'var(--text-secondary)'}}>Pending</span>
                    <span className="font-bold text-warning">{liveCalls.filter(c => c.status === 'Pending').length}</span>
                 </div>
              </div>
            </ChartContainer>
          </div>
        </div>
      </RevealSection>

      <RevealSection delay={100}>
        <UICard title="Recent Calls" subtitle="Latest call records powered by Live Backend" padding={false}>
          {loading ? (
             <div className="p-8 text-center" style={{ color: "var(--text-muted)" }}>Loading History...</div>
          ) : (
             <DataTable columns={columns} data={liveCalls} pageSize={6} />
          )}
        </UICard>
      </RevealSection>
    </div>
  );
}
