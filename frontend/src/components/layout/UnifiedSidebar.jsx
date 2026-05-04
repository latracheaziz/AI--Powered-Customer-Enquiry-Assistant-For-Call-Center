import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import { useLanguage } from '../../context/LanguageContext';
import { 
  HiOutlineHome, HiOutlineUsers, HiOutlineChartBar, 
  HiOutlineCog6Tooth, HiOutlineDocumentChartBar, 
  HiOutlineBriefcase, HiOutlineUserGroup, HiOutlineMicrophone
} from 'react-icons/hi2';
import { 
  LayoutDashboard, Users, BarChart3, Settings, 
  Activity, ArrowLeftToLine 
} from 'lucide-react';

const adminNavItems = [
  { path: '/dashboard', labelKey: 'dashboard', icon: LayoutDashboard },
  { path: '/employees', labelKey: 'team', icon: Users },
  { path: '/analytics', labelKey: 'analytics', icon: BarChart3 },
  { path: '/settings', labelKey: 'settings_title', icon: Settings },
];

const employeeNavItems = [
  { path: '/dashboard', labelKey: 'dashboard', icon: HiOutlineHome },
  { path: '/start-call', labelKey: 'start_call', icon: HiOutlineMicrophone },
  { path: '/call-analytics', labelKey: 'analytics', icon: HiOutlineDocumentChartBar },
  { path: '/my-work', labelKey: 'my_work', icon: HiOutlineBriefcase },
  { path: '/team', labelKey: 'team', icon: HiOutlineUserGroup },
  { path: '/analytics', labelKey: 'analytics', icon: HiOutlineChartBar },
  { path: '/settings', labelKey: 'settings_title', icon: HiOutlineCog6Tooth },
];

export default function UnifiedSidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const { isCollapsed, isMobileOpen, toggleSidebar } = useSidebar();
  const { t } = useLanguage();

  const isEmployee = user?.role === 'employee' || user?.role === 'user';
  const navItems = isEmployee ? employeeNavItems : adminNavItems;

  return (
    <aside 
      className={`fixed top-0 left-0 h-full border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar,var(--surface))] z-[100] transition-all duration-300 flex flex-col ${
        isCollapsed ? 'w-[72px]' : 'w-[260px]'
      } ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <div className="flex items-center gap-3 p-5 border-b border-[var(--border-subtle)] min-h-[72px]">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-glow">
          A
        </div>
        {!isCollapsed && (
          <motion.span 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="font-bold text-lg text-[var(--text-primary)] whitespace-nowrap tracking-tight"
          >
            {isEmployee ? "Employee Dashboard" : "Admin Dashboard"}
          </motion.span>
        )}
      </div>

      <nav className="flex-1 py-6 px-3 overflow-y-auto overflow-x-hidden flex flex-col gap-1.5 flex-nowrap">
        {!isCollapsed && (
          <div className="px-3 pb-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
            Main Menu
          </div>
        )}
        
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.includes(item.path);
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
                isActive 
                  ? 'bg-brand-500/10 text-brand-500' 
                  : 'text-[var(--text-secondary)] hover:bg-[var(--hover-bg,rgba(0,0,0,0.04))] hover:text-[var(--text-primary)]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeNavPattern"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-500 rounded-r-full"
                />
              )}
              
              <Icon 
                size={20} 
                className={`shrink-0 transition-transform duration-200 ${
                  isActive ? 'scale-110' : 'group-hover:scale-110'
                }`}
                style={{ fontSize: 20 }}
              />
              
              {!isCollapsed && (
                <span className="font-medium whitespace-nowrap animate-fade-in text-sm">
                  {t(item.labelKey)}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[var(--border-subtle)]">
        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center w-full gap-2 p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] transition-all duration-200 hidden lg:flex"
        >
          <ArrowLeftToLine 
            size={18} 
            className={`transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}
          />
          {!isCollapsed && <span className="font-medium text-sm">Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
