/**
 * Navbar — top application bar.
 * Contains: hamburger menu, search, theme toggle, messages, notifications, and profile.
 */
import { useTheme } from '../../context/ThemeContext';
import { useSidebar } from '../../context/SidebarContext';
import NotificationPanel from '../ui/NotificationPanel';
import {
  HiOutlineMagnifyingGlass,
  HiOutlineSun, HiOutlineMoon,
  HiOutlineBars3,
  HiOutlineChatBubbleLeftEllipsis,
} from 'react-icons/hi2';

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { isCollapsed, toggleMobileSidebar } = useSidebar();

  return (
    <header className={`navbar ${isCollapsed ? 'collapsed' : ''}`}>
      {/* Left: hamburger + search */}
      <div className="navbar-left">
        <button className="navbar-hamburger" onClick={toggleMobileSidebar}>
          <HiOutlineBars3 />
        </button>
        <div className="navbar-search">
          <HiOutlineMagnifyingGlass className="navbar-search-icon" />
          <input type="text" placeholder="Search anything..." />
        </div>
      </div>

      {/* Right: actions + profile */}
      <div className="navbar-right">
        {/* Light/dark theme toggle */}
        <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
          {isDark ? <HiOutlineSun /> : <HiOutlineMoon />}
        </button>

        {/* Messages icon with unread badge */}
        <button className="navbar-icon-btn" title="Messages">
          <HiOutlineChatBubbleLeftEllipsis />
          <span className="badge has-count">5</span>
        </button>

        <NotificationPanel />

        <div className="navbar-divider" />

        {/* User profile chip */}
        <div className="navbar-profile">
          <div className="navbar-avatar">AZ</div>
          <div className="navbar-profile-info">
            <span className="navbar-profile-name">Aziz</span>
            <span className="navbar-profile-role">Employee</span>
          </div>
        </div>
      </div>
    </header>
  );
}
