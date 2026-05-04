import { NavLink, useLocation } from 'react-router-dom';
import { useSidebar } from '../../context/SidebarContext';
import {
  HiOutlineHome,
  HiOutlineChartBar,
  HiOutlineCog6Tooth,
  HiOutlineUsers,
  HiOutlineDocumentText,
  HiOutlineInboxStack,
  HiOutlineChevronDoubleLeft,
  HiOutlineShieldCheck,
  HiOutlineBolt
} from 'react-icons/hi2';

const navSections = [
  {
    title: 'Main Navigation',
    links: [
      { to: '/', icon: HiOutlineHome, label: 'Dashboard (Home)' },
      { to: '/call-analytics', icon: HiOutlineChartBar, label: 'Call Analytics' },
      { to: '/my-work', icon: HiOutlineDocumentText, label: 'My Work', badge: 'Active' },
      { to: '/team', icon: HiOutlineUsers, label: 'Team' },
    ]
  }
];

export default function Sidebar() {
  const { isCollapsed, isMobileOpen, toggleSidebar, closeMobileSidebar } = useSidebar();
  const location = useLocation();

  const sidebarClass = [
    'sidebar',
    isCollapsed ? 'collapsed' : '',
    isMobileOpen ? 'mobile-open' : ''
  ].filter(Boolean).join(' ');

  return (
    <>
      <div
        className={`sidebar-overlay ${isMobileOpen ? 'visible' : ''}`}
        onClick={closeMobileSidebar}
      />
      <aside className={sidebarClass}>
        {/* Header */}
        <div className="sidebar-header">
          <div className="sidebar-logo">E</div>
          <span className="sidebar-brand" style={{ fontSize: '13px' }}>Employee Dashboard</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navSections.map((section) => (
            <div key={section.title}>
              <div className="sidebar-section-title">{section.title}</div>
              {section.links.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={`sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={closeMobileSidebar}
                  >
                    <span className="sidebar-link-icon"><Icon /></span>
                    <span className="sidebar-link-text">{link.label}</span>
                    {link.badge && (
                      <span className="sidebar-link-badge">{link.badge}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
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
