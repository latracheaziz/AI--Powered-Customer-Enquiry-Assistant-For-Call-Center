import { useState, useEffect } from 'react';
import Badge from '../../components/ui/Badge';
import { employeeAPI, callsAPI } from '../../services/api';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import './EmpTeam.css';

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

const statusBadge = { Present: 'success', active: 'success', offline: 'neutral', Absent: 'danger', inactive: 'danger' };

export default function EmpTeam() {
  const [teamRoster, setTeamRoster] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, statsRes] = await Promise.all([
          employeeAPI.getAll(),
          callsAPI.getDashboardStats()
        ]);
        const employees = empRes.data;
        const leaderboard = statsRes.data.leaderboard || [];

        const realTeam = employees.map(emp => {
          const stats = leaderboard.find(l => l.id === emp.id) || { totalCalls: 0, averageRating: 0 };
          return {
            id: emp.id,
            name: emp.name,
            role: emp.position || 'Agent',
            status: (emp.status === 'active' ? 'Present' : (emp.status === 'inactive' ? 'Absent' : emp.status)) || 'Present',
            avatar: emp.name.substring(0, 2).toUpperCase(),
            completed: stats.totalCalls,
            rating: stats.averageRating
          };
        });
        setTeamRoster(realTeam);
      } catch (err) {
        console.error("Failed to load team data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="emp-team-page">
      <div className="page-header animate-fade-in">
        <div>
          <h1>Team</h1>
          <p>View and manage your team roster and performance.</p>
        </div>
      </div>

      <RevealSection>
        {loading ? (
          <div className="p-8 text-center text-[var(--text-muted)]">Loading team...</div>
        ) : (
          <div className="emp-team-grid">
            {teamRoster.map((member, i) => (
              <div key={member.id} className="emp-team-card" style={{ animationDelay: `${i * 80}ms` }}>
                <div className="emp-team-avatar">{member.avatar}</div>
                <div className="emp-team-info">
                  <div className="emp-team-name">{member.name}</div>
                  <div className="emp-team-role">{member.role}</div>
                </div>
                <Badge variant={statusBadge[member.status] || 'neutral'} size="sm" dot>
                  {member.status}
                </Badge>
                <div className="emp-team-stats">
                  <div className="emp-team-stat">
                    <span className="emp-team-stat-val">{member.completed}</span>
                    <span className="emp-team-stat-label">Calls</span>
                  </div>
                  <div className="emp-team-stat">
                    <span className="emp-team-stat-val">{member.rating ? member.rating : 'N/A'}</span>
                    <span className="emp-team-stat-label">Rating</span>
                  </div>
                </div>
                <div className="emp-team-progress">
                  <div className="emp-team-progress-fill" style={{ width: `${Math.min((member.rating / 5) * 100, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </RevealSection>
    </div>
  );
}
