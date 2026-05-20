/**
 * Sidebar — main navigation panel with collapsible and mobile-overlay behavior.
 *
 * Navigation sections are defined as data (navSections), making it easy to add
 * new pages without touching the JSX template.
 */
import { NavLink, useLocation } from 'react-router-dom';
import { useSidebar } from '../../context/SidebarContext';
import {
  HiOutlineHome, HiOutlineChartBar,
  HiOutlineDocumentText, HiOutlineUsers,
  HiOutlineChevronDoubleLeft,
} from 'react-icons/hi2';

// Each entry maps to a route; optional `badge` renders a label chip
const navSections = [
  {
    title: 'Main Navigation',
    links: [
      { to: '/',               icon: HiOutlineHome,         label: 'Dashboard (Home)' },
      { to: '/call-analytics', icon: HiOutlineChartBar,     label: 'Call Analytics'   },
      { to: '/my-work',        icon: HiOutlineDocumentText, label: 'My Work', badge: 'Active' },
      { to: '/team',           icon: HiOutlineUsers,        label: 'Team'             },
    ],
  },
];

export default function Sidebar() {
  const { isCollapsed, isMobileOpen, toggleSidebar, closeMobileSidebar } = useSidebar();
  const location = useLocation();

  // Build class list dynamically based on state
  const sidebarClass = ['sidebar', isCollapsed && 'collapsed', isMobileOpen && 'mobile-open']
    .filter(Boolean).join(' ');

  return (
    <>
      {/* Mobile overlay — clicking it closes the sidebar */}
      <div className={`sidebar-overlay ${isMobileOpen ? 'visible' : ''}`} onClick={closeMobileSidebar} />

      <aside className={sidebarClass}>
        {/* Brand header */}
        <div className="sidebar-header">
          <div className="sidebar-logo">E</div>
          <span className="sidebar-brand" style={{ fontSize: '13px' }}>Employee Dashboard</span>
        </div>

        {/* Navigation links */}
        <nav className="sidebar-nav">
          {navSections.map((section) => (
            <div key={section.title}>
              <div className="sidebar-section-title">{section.title}</div>
              {section.links.map(({ to, icon: Icon, label, badge }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={`sidebar-link ${location.pathname === to ? 'active' : ''}`}
                  onClick={closeMobileSidebar}
                >
                  <span className="sidebar-link-icon"><Icon /></span>
                  <span className="sidebar-link-text">{label}</span>
                  {badge && <span className="sidebar-link-badge">{badge}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Collapse / expand button at the bottom */}
        <div className="sidebar-footer">
          <button className="sidebar-collapse-btn" onClick={toggleSidebar}>
            <HiOutlineChevronDoubleLeft className="icon" />
            <span className="label">Collapse</span>
          </button>
        </div>
      </aside>
    </>
  );
}
