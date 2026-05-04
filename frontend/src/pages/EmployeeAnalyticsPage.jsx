import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import { motion } from "framer-motion";
import { ArrowLeft, User, MessageSquare, PhoneCall, Award, Upload, Download } from "lucide-react";
import { useEmployees } from "../context/EmployeeContext";
import { callsAPI } from "../services/api";
import CallCard from "../components/CallCard";
import StarRating from "../components/StarRating";
import { buildEmployeePdfHTML, printHtml } from "../hooks/usePdfExport";

export default function EmployeeAnalyticsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const employeeId = parseInt(id, 10);
  const onBack = () => navigate("/analytics");

  const { employees, loading: employeesLoading } = useEmployees();
  const employee = employees.find((e) => e.id === employeeId);

  const [calls, setCalls] = useState([]);
  const [employeeStats, setEmployeeStats] = useState({ totalCalls: 0, averageRating: "0.0" });
  
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch true DB History for this employee
  const loadHistory = async () => {
    try {
      setIsLoading(true);
      const res = await callsAPI.getEmployeeHistory(employeeId);
      if (res.data) {
        setCalls(res.data);
        
        // Compute basic stats
        if (res.data.length > 0) {
          const avg = res.data.reduce((acc, c) => acc + (c.rating || 0), 0) / res.data.length;
          setEmployeeStats({
            totalCalls: res.data.length,
            averageRating: avg.toFixed(1)
          });
        }
      }
    } catch (error) {
      console.error("Failed to load employee call history", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId]);

  const ratingData = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0, Unrated: 0 };
    calls.forEach(c => {
      if (c.rating) {
        counts[c.rating] = (counts[c.rating] || 0) + 1;
      } else {
        counts.Unrated++;
      }
    });
    return Object.entries(counts)
      .filter(([_, count]) => count > 0)
      .sort((a,b) => b[0].localeCompare(a[0])) // Descending stars
      .map(([rating, count]) => ({
        name: rating === 'Unrated' ? 'Unrated' : `${rating} Stars`,
        value: count
      }));
  }, [calls]);

  const intentionData = useMemo(() => {
    let support = 0, billing = 0, inquiry = 0;
    calls.forEach(c => {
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
      { name: 'Support / Fix', value: support },
      { name: 'Billing / Pay', value: billing },
      { name: 'General Inquiry', value: inquiry }
    ].filter(d => d.value > 0);
  }, [calls]);

  const timelineData = useMemo(() => {
    const dateMap = {};
    const reversedCalls = [...calls].reverse(); // Chronological if DB returns descending
    reversedCalls.forEach(c => {
      const dateLabel = c.created_at ? new Date(c.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Unknown';
      if (!dateMap[dateLabel]) {
        dateMap[dateLabel] = { name: dateLabel, Calls: 0, sum: 0 };
      }
      dateMap[dateLabel].Calls += 1;
      dateMap[dateLabel].sum += (c.rating || 0);
    });
    return Object.values(dateMap).map(d => ({
      name: d.name,
      Calls: d.Calls,
      Rating: Number((d.sum / d.Calls).toFixed(1))
    })).slice(-14); // Last 14 segments
  }, [calls]);

  const RATING_COLORS = ['#34d399', '#10b981', '#fcd34d', '#fb923c', '#ef4444', '#9ca3af'];
  const INTENT_COLORS = ['#4f46e5', '#ec4899', '#8b5cf6'];

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("employee_id", employeeId);
      
      // Perform massive proxy upload -> FastAPI -> VoiceEvaluator -> DB
      await callsAPI.analyzeAudio(formData);
      
      // Reload timeline automatically when DB is updated
      await loadHistory();
    } catch (error) {
       console.error("AI Evaluation failed", error);
       alert("Failed to analyze audio. The server might be unreachable or format unsupported.");
    } finally {
      setIsUploading(false);
      // reset file input
      e.target.value = "";
    }
  };

  if (employeesLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-4">
        <p style={{ color: "var(--text-muted)" }}>Loading agent profile...</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-4">
        <p style={{ color: "var(--text-muted)" }}>Agent not found.</p>
        <button onClick={onBack} className="btn-secondary">Go Back</button>
      </div>
    );
  }

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const itemVariants = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex-1 flex flex-col w-full px-6 md:px-10 py-8 overflow-y-auto"
    >
      {/* ─── Back Button ─── */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium w-fit mb-8 group bg-transparent border-0 hover:text-brand-500 transition-colors"
        style={{ color: "var(--text-muted)" }}
      >
        <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
        Back to Dashboard
      </motion.button>

      {/* ─── Agent Profile Banner ─── */}
      <motion.div 
         initial={{ opacity: 0, scale: 0.98 }}
         animate={{ opacity: 1, scale: 1 }}
         className="w-full glass-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-8 mb-10 overflow-hidden relative"
      >
         <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-500/10 blur-[80px] rounded-full" />
         
         <div className="flex flex-col md:flex-row items-center gap-6 relative z-10 w-full">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-brand-500/20 ring-4 ring-white/5">
               {employee.name.charAt(0).toUpperCase()}
            </div>
            
            <div className="text-center md:text-left">
               <h2 className="text-3xl font-black mb-1 tracking-tight" style={{ color: "var(--text-primary)" }}>
                 {employee.name}
               </h2>
               <p className="text-sm font-medium px-3 py-1 bg-black/5 rounded-full inline-flex items-center gap-2 mb-2" style={{ color: "var(--text-secondary)" }}>
                 <User className="w-4 h-4" />
                 {employee.position || "Agent"} • {employee.department || "General"}
               </p>
               <p className="text-sm border-l-2 p-2 border-brand-500/30" style={{ color: "var(--text-muted)" }}>
                 {employee.email} | {employee.phone || "No phone"}
               </p>
            </div>
         </div>

         {/* Stats Panel */}
         <div className="flex items-center justify-center md:justify-end gap-6 md:gap-12 w-full md:w-auto relative z-10 md:pl-6 md:border-l" style={{ borderColor: "var(--glass-border)" }}>
            <div className="flex flex-col items-center">
               <span className="text-xs uppercase font-bold tracking-widest mb-1 text-brand-500">
                  <PhoneCall className="w-4 h-4 inline mr-1" />
                  Calls
               </span>
               <span className="text-3xl font-black" style={{ color: "var(--text-primary)" }}>
                 {employeeStats.totalCalls}
               </span>
            </div>
            <div className="flex flex-col items-center">
               <span className="text-xs uppercase font-bold tracking-widest mb-1 text-amber-500">
                  <Award className="w-4 h-4 inline mr-1" />
                  Avg Rating
               </span>
               <span className="text-3xl font-black mb-1" style={{ color: "var(--text-primary)" }}>
                 {employeeStats.averageRating}
               </span>
               <StarRating rating={parseFloat(employeeStats.averageRating || 0)} size={12} />
            </div>
         </div>
      </motion.div>

      {/* ─── Visualizations ─── */}
      {!isLoading && calls.length > 0 && (
        <div className="mb-10 flex flex-col gap-6 w-full">
          {/* Curve Timeline Chart */}
          <motion.div id="emp-chart-timeline" variants={itemVariants} className="glass-card p-6 flex flex-col w-full border border-[var(--glass-border)] rounded-2xl shadow-sm bg-white/50 dark:bg-[#111]/50 backdrop-blur-md">
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold tracking-wide uppercase text-brand-600">Performance Timeline</h3>
             </div>
             <div className="w-full h-[250px]">
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                   <defs>
                     <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                       <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(150,150,150,0.15)" />
                   <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} dy={10} />
                   <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                   <Tooltip 
                     contentStyle={{ borderRadius: '12px', border: '1px solid var(--glass-border)', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)', background: 'var(--surface, #fff)' }}
                     itemStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                   />
                   <Area type="monotone" dataKey="Calls" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCalls)" activeDot={{ r: 6 }} />
                 </AreaChart>
               </ResponsiveContainer>
             </div>
          </motion.div>

          <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            {/* Donut Chart: Ratings */}
            <motion.div id="emp-chart-rating" variants={itemVariants} className="glass-card p-6 flex flex-col items-center border border-[var(--glass-border)] rounded-2xl shadow-sm bg-white/50 dark:bg-[#111]/50 backdrop-blur-md">
              <h3 className="text-sm font-bold tracking-wide uppercase mb-4 text-emerald-500">Rating Consistency</h3>
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)', background: 'var(--bg-card, #111)' }}
                    itemStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  <Pie
                    data={ratingData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {ratingData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={RATING_COLORS[index % RATING_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            </motion.div>

            {/* Pie Chart: Intentions */}
            <motion.div id="emp-chart-intent" variants={itemVariants} className="glass-card p-6 flex flex-col items-center border border-[var(--glass-border)] rounded-2xl shadow-sm bg-white/50 dark:bg-[#111]/50 backdrop-blur-md">
              <h3 className="text-sm font-bold tracking-wide uppercase mb-4 text-purple-500">Call Intentions Handled</h3>
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)', background: 'var(--bg-card, #111)' }}
                    itemStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  <Pie
                    data={intentionData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    stroke="none"
                  >
                    {intentionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={INTENT_COLORS[index % INTENT_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            </motion.div>
          </motion.div>
        </div>
      )}

      {/* ─── Actions & List Header ─── */}
      <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
           <MessageSquare className="w-5 h-5 text-brand-500" />
           <h3 className="text-xl font-bold tracking-tight text-black dark:text-white">
             Recent Call Evaluations
           </h3>
           <span className="text-xs px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-600 font-bold ml-2">
             DB Records
           </span>
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          {/* Download PDF Button */}
          <button
            onClick={() => {
              const chart1 = document.getElementById("emp-chart-timeline")?.querySelector(".recharts-wrapper")?.innerHTML || "";
              const chart2 = document.getElementById("emp-chart-rating")?.querySelector(".recharts-wrapper")?.innerHTML || "";
              const chart3 = document.getElementById("emp-chart-intent")?.querySelector(".recharts-wrapper")?.innerHTML || "";

              const html = buildEmployeePdfHTML({
                employee,
                stats: employeeStats,
                calls,
                generatedAt: new Date().toLocaleString(),
                charts: [
                  { title: "Performance Timeline", svg: chart1, fullWidth: true },
                  { title: "Rating Consistency", svg: chart2 },
                  { title: "Call Intentions Handled", svg: chart3 }
                ]
              });
              printHtml(html, `Report-${employee?.name || 'Agent'}`);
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

          {/* Magic File Upload Triggering LLM API */}
          <div className="relative overflow-hidden w-fit rounded-lg shadow-sm border" style={{ borderColor: "var(--glass-border)" }}>
             <label className={`btn-primary !m-0 !w-full cursor-pointer flex items-center justify-center gap-2 transition-all ${isUploading ? 'opacity-80' : ''}`}>
               <Upload className="w-4 h-4" />
               {isUploading ? "AI Evaluating Audio (approx 30s)..." : "Upload Call Audio"}
               <input type="file" accept="audio/*" className="absolute hidden" onChange={handleFileUpload} disabled={isUploading} />
             </label>
             {isUploading && (
               <motion.div className="absolute inset-0 bg-white/20" initial={{ x: "-100%" }} animate={{ x: "100%" }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} />
             )}
          </div>
        </div>
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="w-full flex flex-col gap-4">
        {isLoading ? (
          <div className="p-8 text-center" style={{ color: "var(--text-muted)" }}>Loading records from DB...</div>
        ) : calls.length === 0 ? (
          <motion.div variants={itemVariants} className="p-8 text-center border-2 border-dashed rounded-xl" style={{ borderColor: "var(--glass-border)" }}>
            <p style={{ color: "var(--text-muted)" }}>No actual AI call evaluations exist for this agent in the database yet. Click the button above to upload an audio file and generate one!</p>
          </motion.div>
        ) : (
          calls.map((call) => (
            <motion.div key={call.id} variants={itemVariants} className="w-full">
              <CallCard call={call} />
            </motion.div>
          ))
        )}
      </motion.div>

    </motion.div>
  );
}
