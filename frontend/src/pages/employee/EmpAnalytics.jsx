import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
  ComposedChart, Line, PieChart, Pie, Cell
} from 'recharts';
import ChartContainer from '../../components/ui/ChartContainer';
import DataTable from '../../components/ui/DataTable';
import UICard from '../../components/ui/UICard';
import EmpStatCard from '../../components/ui/EmpStatCard';
import { useState, useEffect, useMemo } from 'react';
import Badge from '../../components/ui/Badge';
import { callsAPI } from '../../services/api';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { HiOutlineCurrencyDollar, HiOutlineArrowTrendingUp, HiOutlineChartBar, HiOutlineUsers } from 'react-icons/hi2';
import './EmpAnalytics.css';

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

const topEmployeesColumns = [
  { key: 'name', label: 'Employee Name' },
  { key: 'totalCalls', label: 'Total Calls', render: (v) => v.toLocaleString() },
  { key: 'averageRating', label: 'Avg Rating', render: (v) => `${v.toFixed(1)} / 5` },
  { key: 'trend', label: 'Status', render: () => (
    <Badge variant="success" size="sm">Active</Badge>
  )},
];

export default function EmpAnalytics() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await callsAPI.getDashboardStats();
        setDashboardData(data);
      } catch (err) {
        console.error("Failed to fetch analytics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const callVolumeData = useMemo(() => {
    if (!dashboardData?.calls) return [];
    
    // Group by Date
    const daily = {};
    dashboardData.calls.forEach(c => {
      const date = new Date(c.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (!daily[date]) daily[date] = { date, completed: 0, pending: 0, failed: 0 };
      if (c.status === 'Completed') daily[date].completed++;
      else if (c.status === 'Failed') daily[date].failed++;
      else daily[date].pending++;
    });

    return Object.values(daily).slice(-15); // last 15 days
  }, [dashboardData]);

  const dailyPerformance = useMemo(() => {
    if (!dashboardData?.calls) return [];
    
    const daily = {};
    const reversed = [...dashboardData.calls].reverse();
    reversed.forEach(c => {
      const date = new Date(c.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (!daily[date]) daily[date] = { date, TotalCalls: 0, ratingSum: 0 };
      daily[date].TotalCalls++;
      daily[date].ratingSum += (c.rating || 0);
    });

    return Object.values(daily).map(d => ({
       date: d.date,
       TotalCalls: d.TotalCalls,
       AvgRating: Number((d.ratingSum / d.TotalCalls).toFixed(1))
    })).slice(-14); 
  }, [dashboardData]);

  const priorityData = useMemo(() => {
      if (!dashboardData?.calls) return [];
      let high = 0, med = 0, low = 0;
      dashboardData.calls.forEach(c => {
         const score = (c.rating || 0) * 20;
         if (score < 50) high++; 
         else if (score < 80) med++;
         else low++;
      });
      return [
        { name: 'High Priority (Needs Review)', value: high },
        { name: 'Med Priority (Standard)', value: med },
        { name: 'Low Priority (Excellent)', value: low }
      ].filter(d => d.value > 0);
  }, [dashboardData]);

  const PIE_COLORS = ['#ef4444', '#f59e0b', '#10b981'];

  const topEmployees = dashboardData?.leaderboard || [];
  return (
    <div className="emp-analytics-page">
      <div className="page-header animate-fade-in">
        <div>
          <h1>Analytics</h1>
          <p>Revenue trends, channel performance, and weekly activity.</p>
        </div>
      </div>

      <RevealSection>
        <div className="emp-analytics-kpi-row">
          <EmpStatCard title="Total Company Calls" value={dashboardData?.total_calls || 0} color="primary" icon={HiOutlineChartBar} />
          <EmpStatCard title="Global Rating Avg" value={`${dashboardData?.global_rating || 0}/5`} color="success" icon={HiOutlineArrowTrendingUp} delay={60} />
          <EmpStatCard title="Active Agents" value={topEmployees.length} color="accent" icon={HiOutlineUsers} delay={120} />
          <EmpStatCard title="Total Completed" value={dashboardData?.calls?.filter(c => c.status === 'Completed').length || 0} color="warning" icon={HiOutlineCurrencyDollar} delay={180} />
        </div>
      </RevealSection>

      <RevealSection delay={80}>
        <div className="emp-analytics-charts-row grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ChartContainer title="Call Volume vs Rating" subtitle="Dual-axis business performance overlay"
              tabs={[{ key: 'all', label: 'Overview' }]}>
              {() => (
                <ResponsiveContainer width="100%" height={280}>
                  <ComposedChart data={dailyPerformance}>
                    <defs>
                      <linearGradient id="compGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle, rgba(0,0,0,0.06))" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="right" orientation="right" domain={[0, 5]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: 'var(--emp-bg-card, var(--glass-bg))', border: '1px solid var(--border-color)', borderRadius: '10px', fontSize: '12px', color: 'var(--text-primary)' }} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Area yAxisId="left" type="monotone" dataKey="TotalCalls" fill="url(#compGrad)" stroke="#6366f1" strokeWidth={2} name="Total Volume" />
                    <Line yAxisId="right" type="monotone" dataKey="AvgRating" stroke="#f59e0b" strokeWidth={3} name="Average Rating" dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </ChartContainer>
          </div>

          <div className="lg:col-span-1">
            <ChartContainer title="Escalation Priorities" subtitle="Call volume requiring manager review">
              <ResponsiveContainer width="100%" height={280}>
                 <PieChart>
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--border-color)', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)', backgroundColor: 'var(--emp-bg-card, #111)', color: "var(--text-primary)" }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', color: 'var(--text-primary)' }} />
                    <Pie data={priorityData} cx="50%" cy="45%" innerRadius={60} outerRadius={85} paddingAngle={2} dataKey="value" stroke="none">
                       {priorityData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                       ))}
                    </Pie>
                 </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </div>
      </RevealSection>

      <RevealSection delay={160}>
        <UICard title="Top Performers" subtitle="Ranking by average AI rating" padding={false}>
          {loading ? (
             <div className="p-8 text-center text-[var(--text-muted)]">Loading metrics...</div>
          ) : (
            <DataTable columns={topEmployeesColumns} data={topEmployees} pageSize={6} />
          )}
        </UICard>
      </RevealSection>
    </div>
  );
}
