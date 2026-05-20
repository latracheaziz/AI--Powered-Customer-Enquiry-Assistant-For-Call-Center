/**
 * NotificationPanel — bell icon that opens a dismissible notification dropdown.
 * Supports marking all notifications as read and dismissing individual items.
 */
import { useState, useRef, useEffect } from 'react';
import { HiOutlineBell, HiOutlineCheckCircle, HiOutlineXMark } from 'react-icons/hi2';
import './NotificationPanel.css';

// Demo notification data
const INITIAL_NOTIFS = [
  { id: 1, type: 'success', title: 'Order completed',      body: 'ORD-003 by Sara Okafor was fulfilled.',    time: '2m ago',  read: false },
  { id: 2, type: 'warning', title: 'Payment pending',      body: 'ORD-006 from Noah Patel awaits payment.',  time: '18m ago', read: false },
  { id: 3, type: 'info',    title: 'New team member',      body: 'Oliver Kim joined the Enterprise plan.',  time: '1h ago',  read: false },
  { id: 4, type: 'danger',  title: 'Order cancelled',      body: 'ORD-009 by Ava Nguyen was cancelled.',    time: '3h ago',  read: true  },
  { id: 5, type: 'success', title: 'Server uptime 99.97%', body: 'All systems are operating normally.',      time: '5h ago',  read: true  },
  { id: 6, type: 'info',    title: 'Weekly report ready',  body: 'Your analytics report is available.',     time: '1d ago',  read: true  },
];

// Maps notification type to its accent color
const TYPE_COLOR = {
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  danger:  'var(--color-danger)',
  info:    'var(--color-primary)',
};

export default function NotificationPanel() {
  const [open,   setOpen]   = useState(false);
  const [notifs, setNotifs] = useState(INITIAL_NOTIFS);
  const ref = useRef(null);

  const unreadCount = notifs.filter((n) => !n.read).length;

  // Close panel when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = () => setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
  const dismiss     = (id) => setNotifs((prev) => prev.filter((n) => n.id !== id));

  return (
    <div className="notif-wrap" ref={ref}>
      {/* Bell trigger button */}
      <button className="navbar-icon-btn" onClick={() => setOpen((o) => !o)} title="Notifications">
        <HiOutlineBell />
        {unreadCount > 0 && <span className="badge has-count">{unreadCount}</span>}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="notif-panel">
          <div className="notif-panel-header">
            <span className="notif-panel-title">Notifications</span>
            {unreadCount > 0 && (
              <button className="notif-mark-all" onClick={markAllRead}>
                <HiOutlineCheckCircle /> Mark all read
              </button>
            )}
          </div>

          <div className="notif-list">
            {notifs.length === 0 ? (
              <div className="notif-empty">You're all caught up 🎉</div>
            ) : (
              notifs.map((n) => (
                <div key={n.id} className={`notif-item ${n.read ? 'read' : ''}`}>
                  <span className="notif-dot" style={{ background: TYPE_COLOR[n.type] }} />
                  <div className="notif-body">
                    <div className="notif-title">{n.title}</div>
                    <div className="notif-desc">{n.body}</div>
                    <div className="notif-time">{n.time}</div>
                  </div>
                  <button className="notif-dismiss" onClick={() => dismiss(n.id)} title="Dismiss">
                    <HiOutlineXMark />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
