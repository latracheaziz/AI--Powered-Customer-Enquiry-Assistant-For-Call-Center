import { useMemo, useState, useEffect } from "react";
import { PieChart, Pie, Cell } from "recharts";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users,
  Search,
  Award,
  BarChart as BarChartIcon,
  TrendingUp,
  Filter,
  Download,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { callsAPI } from "../services/api";
import { useChartTheme } from "../hooks/useChartTheme";
import StatCard from "../components/StatCard";
import ChartCard from "../components/ChartCard";
import StarRating from "../components/StarRating";
import { buildGlobalPdfHTML, printHtml } from "../hooks/usePdfExport";

function CustomTooltip({ active, payload, label, chartTheme, suffix = "" }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl px-4 py-3 text-xs shadow-xl"
      style={{
        background: chartTheme.tooltip.bg,
        border: `1px solid ${chartTheme.tooltip.border}`,
      }}
    >
      <p className="font-semibold mb-1" style={{ color: chartTheme.tooltip.text }}>
        {label}
      </p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span style={{ color: chartTheme.tooltip.label }}>
            {entry.name}:
          </span>
          <span className="font-semibold" style={{ color: chartTheme.tooltip.text }}>
            {entry.value}{suffix}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const chartTheme = useChartTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [statsData, setStatsData] = useState({
      total_calls: 0,
      global_rating: 0,
      leaderboard: [],
      calls: []
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
       try {
         setIsLoading(true);
         // Dynamic data fetch replacing mock structure
         const res = await callsAPI.getDashboardStats();
         if (mounted && res.data) {
           setStatsData(res.data);
         }
       } catch (error) {
           console.error("Failed to load global caller stats from DB:", error);
       } finally {
         if (mounted) setIsLoading(false);
       }
    })();
    return () => { mounted = false; };
  }, []);

  const [timeFilter, setTimeFilter] = useState("ALL"); // ALL, 7D, 30D
  
  const filteredCalls = useMemo(() => {
     if (timeFilter === "ALL") return statsData.calls || [];
     const cutoff = new Date();
     cutoff.setDate(cutoff.getDate() - (timeFilter === "7D" ? 7 : 30));
     return (statsData.calls || []).filter(c => new Date(c.created_at) >= cutoff);
  }, [statsData.calls, timeFilter]);

  const leaderboard = useMemo(() => {
    return statsData.leaderboard.filter(e => 
      e.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [statsData.leaderboard, searchQuery]);

  const barData = useMemo(() => {
    return leaderboard.map(emp => ({
      name: (emp.name || "Unknown").split(" ")[0],
      rating: parseFloat(emp.averageRating)
    }));
  }, [leaderboard]);

  const ratingDist = useMemo(() => {
     const counts = { "1 Star": 0, "2 Stars": 0, "3 Stars": 0, "4 Stars": 0, "5 Stars": 0 };
     filteredCalls.forEach(c => {
         if (c.rating === 1) counts["1 Star"]++;
         else if (c.rating === 2) counts["2 Stars"]++;
         else if (c.rating === 3) counts["3 Stars"]++;
         else if (c.rating === 4) counts["4 Stars"]++;
         else if (c.rating === 5) counts["5 Stars"]++;
     });
     return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [filteredCalls]);

  const intentData = useMemo(() => {
      let support = 0, billing = 0, inquiry = 0;
      filteredCalls.forEach(c => {
        const text = (c.transcript || '').toLowerCase();
        if (['help', 'issue', 'problem', 'fix', 'error', 'broken', 'wrong'].some(w => text.includes(w))) {
          support++;
        } else if (['pay', 'billing', 'card', 'charge', 'money', 'refund', 'cost'].some(w => text.includes(w))) {
          billing++;
        } else {
          inquiry++;
        }
      });
      return [
        { name: 'Support', value: support },
        { name: 'Billing', value: billing },
        { name: 'General Inquiry', value: inquiry }
      ].filter(d => d.value > 0);
  }, [filteredCalls]);

  const kpis = useMemo(() => {
      const total = filteredCalls.length;
      let sum = 0, maxR = 0, minR = 5, ratedCount = 0;
      filteredCalls.forEach(c => {
          if (c.rating) {
              sum += c.rating;
              ratedCount++;
              if(c.rating > maxR) maxR = c.rating;
              if(c.rating < minR) minR = c.rating;
          }
      });
      if (ratedCount === 0) minR = 0;
      const avg = ratedCount > 0 ? (sum / ratedCount).toFixed(1) : "0.0";
      return { total, avg, maxR, minR };
  }, [filteredCalls]);

  const topAgent = leaderboard.length > 0 ? leaderboard[0] : null;
  const PIE_COLORS = ['#6366f1', '#ec4899', '#8b5cf6'];

  const stagger = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="flex-1 px-8 py-6 w-full overflow-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
              Call Performance Analytics
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              AI-driven insights on team communication from live DB records
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="relative flex items-center bg-[var(--surface)] border border-[var(--glass-border)] rounded-lg px-3 py-1.5 shadow-sm">
               <Filter className="w-4 h-4 mr-2" style={{ color: "var(--text-muted)" }} />
               <select 
                  className="bg-transparent text-sm focus:outline-none font-medium cursor-pointer" 
                  style={{ color: "var(--text-primary)" }}
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value)}
               >
                 <option value="ALL">All Time</option>
                 <option value="30D">Last 30 Days</option>
                 <option value="7D">Last 7 Days</option>
               </select>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--text-muted)" }} />
              <input
                type="text"
                placeholder="Search agent..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-9 !py-2 !text-sm"
                style={{ minWidth: "220px" }}
              />
            </div>
            {/* ─── Download PDF Button ─── */}
            <button
              onClick={() => {
                const chart1 = document.getElementById("chart-rating-agent")?.querySelector(".recharts-wrapper")?.innerHTML || "";
                const chart2 = document.getElementById("chart-category-dist")?.querySelector(".recharts-wrapper")?.innerHTML || "";
                const chart3 = document.getElementById("chart-data-hist")?.querySelector(".recharts-wrapper")?.innerHTML || "";

                const html = buildGlobalPdfHTML({
                  kpis,
                  leaderboard: statsData.leaderboard,
                  timeFilter,
                  generatedAt: new Date().toLocaleString(),
                  charts: [
                    { title: "Average Rating Per Agent", svg: chart1 },
                    { title: "Global Category Distribution", svg: chart2 },
                    { title: "Rating Data Histogram", svg: chart3 }
                  ]
                });
                printHtml(html, 'Analytics-Report');
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all"
              style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
                whiteSpace: 'nowrap',
              }}
            >
              <Download className="w-4 h-4" />
              Download PDF
            </button>
          </div>
        </div>
      </motion.div>

      {/* KPI Row (Total, Average, Max, Min) */}
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <motion.div variants={fadeUp}>
          <StatCard icon={BarChartIcon} label="Total Records" value={kpis.total} color="#6366f1" />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatCard icon={TrendingUp} label="Global Average" value={`${kpis.avg} ⭐`} color="#f59e0b" />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatCard icon={Award} label="Max Rating Record" value={`${kpis.maxR} ⭐`} color="#10b981" />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatCard icon={Users} label="Min Rating Record" value={`${kpis.minR} ⭐`} color="#ef4444" />
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Rating Chart */}
        <div id="chart-rating-agent" className="lg:col-span-2">
          <ChartCard title="Average Rating Per Agent" subtitle="Scores synchronized from AI backend">
            {isLoading ? (
               <div className="flex items-center justify-center h-[260px] text-sm" style={{ color: "var(--text-muted)" }}>Loading live data...</div>
            ) : barData.length === 0 ? (
               <div className="flex items-center justify-center h-[260px] text-sm" style={{ color: "var(--text-muted)" }}>No call data available yet. Add calls via Employee View.</div>
            ) : (
               <ResponsiveContainer width="100%" height={260}>
                <BarChart data={barData} barGap={4} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: chartTheme.axis }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: chartTheme.axis }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: chartTheme.grid, opacity: 0.3 }} content={<CustomTooltip chartTheme={chartTheme} suffix=" ⭐" />} />
                  <Bar dataKey="rating" name="Avg Rating" fill="#f59e0b" radius={[4, 4, 0, 0]} animationDuration={800} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        {/* Global Leaderboard */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card flex flex-col p-0 overflow-hidden">
          <div className="p-5" style={{ borderBottom: "1px solid var(--glass-border)", background: "var(--hover-bg)" }}>
            <h3 className="text-base font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
              <Award className="w-5 h-5 text-amber-500" />
              Global Leaderboard
            </h3>
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Ranked by AI average rating</p>
          </div>
          
          <div className="flex-1 overflow-y-auto max-h-[260px]">
             {isLoading ? (
                  <div className="p-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>Syncing...</div>
             ) : leaderboard.length === 0 ? (
                <div className="p-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                  No agents found.
                </div>
             ) : (
                <div className="divide-y" style={{ borderColor: "var(--glass-border)" }}>
                  {leaderboard.map((emp, idx) => (
                    <motion.button 
                      key={emp.id} 
                      onClick={() => navigate(`/employee-analytics/${emp.id}`)}
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-black/5 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="font-bold w-4 text-center" style={{ color: idx < 3 ? "var(--text-primary)" : "var(--text-muted)" }}>
                          {idx + 1}
                        </div>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                          {emp.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-semibold block" style={{ color: "var(--text-primary)" }}>{emp.name}</div>
                          <div className="text-xs" style={{ color: "var(--text-muted)" }}>{emp.totalCalls} Calls logged</div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{emp.averageRating}</span>
                        <StarRating rating={emp.averageRating} max={5} size={10} />
                      </div>
                    </motion.button>
                  ))}
                </div>
             )}
          </div>
        </motion.div>
      </div>

      {/* Modern Dashboard Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Category Distribution Pie Chart */}
        <div id="chart-category-dist">
          <ChartCard title="Global Category Distribution" subtitle="AI intent analysis across all recorded queries">
             <ResponsiveContainer width="100%" height={260}>
               <PieChart>
                  <Tooltip cursor={{ fill: chartTheme.grid, opacity: 0.3 }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)', color: '#000' }} />
                  <Pie data={intentData} cx="50%" cy="50%" outerRadius={90} dataKey="value" stroke="none">
                     {intentData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                     ))}
                  </Pie>
               </PieChart>
             </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Histogram Data Distribution */}
        <div id="chart-data-hist">
          <ChartCard title="Rating Data Histogram" subtitle="Global distribution of call scores (1 to 5)">
             <ResponsiveContainer width="100%" height={260}>
               <BarChart data={ratingDist} barGap={4} barSize={40}>
                 <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} vertical={false} />
                 <XAxis dataKey="name" tick={{ fontSize: 11, fill: chartTheme.axis }} axisLine={false} tickLine={false} />
                 <YAxis tick={{ fontSize: 11, fill: chartTheme.axis }} axisLine={false} tickLine={false} />
                 <Tooltip cursor={{ fill: chartTheme.grid, opacity: 0.3 }} content={<CustomTooltip chartTheme={chartTheme} suffix=" Calls" />} />
                 <Bar dataKey="count" name="Frequency" fill="#10b981" radius={[4, 4, 0, 0]} animationDuration={800} />
               </BarChart>
             </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>

      {/* Roster Full CTA */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="text-center p-8 rounded-2xl border border-dashed" style={{ borderColor: "var(--glass-border)", background: "var(--surface-50)" }}>
        <p style={{ color: "var(--text-muted)" }} className="text-sm flex flex-col gap-2">
          <span>Click on any agent in the leaderboard to drill down into their specific AI evaluations and call transcripts.</span>
          <span className="font-semibold text-brand-500">Live data actively powered by Local FastAPI & PyTorch.</span>
        </p>
      </motion.div>
    </div>
  );
}
