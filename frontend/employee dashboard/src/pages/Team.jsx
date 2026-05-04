import { HiOutlineUserPlus, HiOutlineEnvelope, HiOutlineEllipsisVertical } from 'react-icons/hi2';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { teamRoster } from '../data/dummyData';
import './Team.css';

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

const statusVariant = { active: 'success', inactive: 'warning', offline: 'neutral' };

const teamColumns = [
  {
    key: 'name',
    label: 'Member',
    render: (v, row) => (
      <div className="team-member-cell">
        <div className="team-avatar">{row.avatar}</div>
        <div>
          <div className="team-member-name">{v}</div>
          <div className="team-member-role">{row.role}</div>
        </div>
      </div>
    ),
  },
  {
    key: 'status',
    label: 'Status',
    render: (v) => (
      <Badge variant={statusVariant[v] ?? 'neutral'} dot>
        {v.charAt(0).toUpperCase() + v.slice(1)}
      </Badge>
    ),
  },
  { key: 'tasks', label: 'Tasks', render: (v) => `${v} assigned` },
  {
    key: 'completed',
    label: 'Progress',
    render: (v, row) => {
      const pct = Math.round((v / row.tasks) * 100);
      return (
        <div className="team-progress">
          <div className="team-progress-track">
            <div className="team-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="team-progress-label">{pct}%</span>
        </div>
      );
    },
  },
  {
    key: 'id',
    label: 'Actions',
    sortable: false,
    render: () => (
      <div className="team-actions">
        <button className="team-action-btn" title="Send email"><HiOutlineEnvelope /></button>
        <button className="team-action-btn" title="More"><HiOutlineEllipsisVertical /></button>
      </div>
    ),
  },
];

export default function Team() {
  return (
    <div className="team-page">
      <div className="page-header animate-fade-in">
        <div>
          <h1>Employee Team</h1>
          <p>Manage your agent team, roles, and overall performance.</p>
        </div>
        <Button variant="primary" size="sm" icon={HiOutlineUserPlus}>Add Agent</Button>
      </div>

      {/* Team cards grid */}
      <RevealSection>
        <div className="team-cards-grid">
          {teamRoster.map((m, i) => {
            const pct = Math.round((m.completed / m.tasks) * 100);
            return (
              <div key={m.id} className="team-card" style={{ animationDelay: `${i * 60}ms` }}>
                <div className="team-card-top">
                  <div className="team-card-avatar">{m.avatar}</div>
                  <Badge variant={statusVariant[m.status] ?? 'neutral'} dot>{m.status}</Badge>
                </div>
                <div className="team-card-name">{m.name}</div>
                <div className="team-card-role">{m.role}</div>
                <div className="team-card-stats">
                  <div>
                    <span className="tcst-val">{m.tasks}</span>
                    <span className="tcst-lbl">Tasks</span>
                  </div>
                  <div>
                    <span className="tcst-val">{m.completed}</span>
                    <span className="tcst-lbl">Done</span>
                  </div>
                  <div>
                    <span className="tcst-val" style={{ color: pct >= 80 ? 'var(--color-success)' : pct >= 50 ? 'var(--color-warning)' : 'var(--color-danger)' }}>
                      {pct}%
                    </span>
                    <span className="tcst-lbl">Rate</span>
                  </div>
                </div>
                <div className="team-card-bar-track">
                  <div className="team-card-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="team-card-actions">
                  <Button variant="ghost" size="sm">Message</Button>
                  <Button variant="secondary" size="sm">Profile</Button>
                </div>
              </div>
            );
          })}
        </div>
      </RevealSection>

      {/* Table view */}
      <RevealSection delay={100}>
        <Card title="Agent Roster" subtitle="Complete agent directory and status">
          <DataTable columns={teamColumns} data={teamRoster} pageSize={6} />
        </Card>
      </RevealSection>
    </div>
  );
}
