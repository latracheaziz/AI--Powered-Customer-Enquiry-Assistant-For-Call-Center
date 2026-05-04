import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import { useTheme } from '../../context/ThemeContext';
import NotificationPanel from '../ui/NotificationPanel';
import { HiOutlineBars3, HiOutlineMagnifyingGlass, HiOutlineMoon, HiOutlineSun } from 'react-icons/hi2';

export default function UnifiedNavbar() {
  const { user, logout } = useAuth();
  const { isCollapsed, toggleMobileSidebar } = useSidebar();
  const { theme, toggleTheme } = useTheme();

  return (
    <header 
      className={`fixed top-0 right-0 h-[64px] border-b border-[var(--border-subtle)] bg-[var(--bg-navbar,var(--glass-bg))] backdrop-blur-md z-50 transition-all duration-300 flex items-center justify-between px-4 lg:px-8 w-full ${
        isCollapsed ? 'lg:w-[calc(100%-72px)]' : 'lg:w-[calc(100%-260px)]'
      }`}
    >
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={toggleMobileSidebar}
          className="p-2 -ml-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] lg:hidden transition-colors"
        >
          <HiOutlineBars3 size={24} />
        </button>

        <div className="relative hidden md:block w-72">
          <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" size={18} />
          <input 
            type="text" 
            placeholder="Search anything..." 
            className="w-full pl-10 pr-4 py-2 bg-[var(--bg-input,var(--surface-50))] border border-[var(--border-color)] rounded-full text-sm text-[var(--text-primary)] focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4 shrink-0">
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-brand-500 transition-all focus:outline-none"
        >
          {theme === 'dark' ? <HiOutlineSun size={20} /> : <HiOutlineMoon size={20} />}
        </button>
        

        <div className="w-px h-8 bg-[var(--border-subtle)] mx-1 lg:mx-2 hidden sm:block"></div>

        <div className="flex items-center gap-3 pl-1 pr-1 py-1 rounded-full hover:bg-[var(--color-primary-light,var(--active-bg))] cursor-pointer transition-colors" onClick={logout}>
          <div className="hidden sm:flex flex-col items-end mr-1">
            <span className="text-sm font-semibold text-[var(--text-primary)] leading-tight">{user?.full_name || 'User'}</span>
            <span className="text-xs text-[var(--text-tertiary)] capitalize">{user?.role || 'Admin'}</span>
          </div>
          <div className="w-8 h-8 md:w-9 md:h-9 bg-gradient-to-tr from-brand-500 to-accent rounded-full flex items-center justify-center text-white font-bold shadow-md">
            {user?.full_name?.[0]?.toUpperCase() || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
}
