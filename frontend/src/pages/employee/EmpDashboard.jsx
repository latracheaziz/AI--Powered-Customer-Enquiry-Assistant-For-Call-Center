import { useState, useEffect, useMemo } from 'react';
import EmpStatCard from '../../components/ui/EmpStatCard';
import SquareSTT from '../../components/ui/SquareSTT';
import SquareAnalytics from '../../components/ui/SquareAnalytics';
import { callsAPI } from '../../services/api';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { HiOutlinePhone, HiOutlineClock, HiOutlineStar, HiOutlineCheckCircle } from 'react-icons/hi2';
import './EmpDashboard.css';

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

export default function EmpDashboard() {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let intervalId;
    const fetchHistory = async () => {
      try {
        const { data } = await callsAPI.getDashboardStats();
        setCalls(data.calls || []);
      } catch (err) {
        console.error("Failed to fetch history", err);
      } finally {
        setLoading(false);
      }
    };
    
    // Initial fetch
    fetchHistory();
    
    // Poll every 5 seconds
    intervalId = setInterval(fetchHistory, 5000);
    
    return () => clearInterval(intervalId);
  }, []);

  const stats = useMemo(() => {
    const total = calls.length;
    const completed = calls.filter(c => c.status === 'Completed').length;
    const pending = calls.filter(c => c.status === 'Pending').length;
    
    // Average rating
    const ratedCalls = calls.filter(c => c.rating > 0);
    const avgRating = ratedCalls.length > 0 
      ? (ratedCalls.reduce((acc, c) => acc + c.rating, 0) / ratedCalls.length).toFixed(1)
      : '0.0';

    return [
      { id: 1, title: 'Total Calls', value: total, color: 'brand', icon: HiOutlinePhone },
      { id: 2, title: 'Completed', value: completed, color: 'success', icon: HiOutlineCheckCircle },
      { id: 3, title: 'Avg Rating', value: `${avgRating}/5`, color: 'warning', icon: HiOutlineStar },
      { id: 4, title: 'Pending AI', value: pending, color: 'indigo', icon: HiOutlineClock },
    ];
  }, [calls]);

  const sortedCalls = useMemo(() => {
    return [...calls].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }, [calls]);

  // Try to find the most recent call that actually has a transcribed text
  const lastCallWithSTT = useMemo(() => {
    return sortedCalls.find(c => c.status === 'Completed' && c.transcript && c.transcript.trim() !== '') || sortedCalls[0] || null;
  }, [sortedCalls]);

  return (
    <div className="emp-dashboard-page">
      <div className="page-header animate-fade-in">
        <div>
          <h1>Dashboard</h1>
          <p>Your real-time overview and live AI speech-to-text analysis.</p>
        </div>
      </div>

      <RevealSection>
        <div className="emp-metrics-grid">
          {stats.map((stat, i) => (
            <EmpStatCard
              key={stat.id}
              title={stat.title}
              value={stat.value}
              color={stat.color}
              icon={stat.icon}
              delay={i * 60}
            />
          ))}
        </div>
      </RevealSection>

      <RevealSection delay={100}>
        <div className="emp-hero-row">
          <div className="emp-hero-main">
            <SquareSTT lastCall={lastCallWithSTT} />
          </div>
          <div className="emp-hero-side">
            <SquareAnalytics lastCall={lastCallWithSTT} calls={calls} />
          </div>
        </div>
      </RevealSection>
    </div>
  );
}
