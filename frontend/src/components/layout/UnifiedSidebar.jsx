import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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
      className={`fixed top-0 left-0 h-full border-r border-[var(--border-subtle)] z-[100] transition-all duration-300 flex flex-col ${
        isCollapsed ? 'w-[72px]' : 'w-[260px]'
      } ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
      style={{
        background: 'var(--bg-sidebar, var(--surface))',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      {/* Top gradient line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] z-10"
        style={{ background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #06b6d4)' }}
      />

      {/* Logo / Brand */}
      <div className="flex items-center gap-3 p-5 border-b border-[var(--border-subtle)] min-h-[72px]">
        <motion.div
          whileHover={{ scale: 1.1, rotate: -5 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0 relative"
          style={{
            background: 'linear-gradient(135deg, #4f46e5, #6366f1, #8b5cf6)',
            boxShadow: '0 0 0 2px rgba(99,102,241,0.2), 0 4px 16px rgba(99,102,241,0.35)',
          }}
        >
          A
          {/* Subtle pulse ring */}
          <span className="absolute inset-0 rounded-xl animate-ping"
            style={{ background: 'rgba(99,102,241,0.2)', animationDuration: '3s' }}
          />
        </motion.div>

        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              <span className="font-bold text-[15px] text-[var(--text-primary)] whitespace-nowrap tracking-tight block leading-tight">
                {isEmployee ? 'Employee Dashboard' : 'Admin Dashboard'}
              </span>
              <span className="text-[10.5px] font-semibold uppercase tracking-widest"
                style={{ color: '#6366f1', letterSpacing: '0.1em' }}
              >
                AI Call Center
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-5 px-3 overflow-y-auto overflow-x-hidden flex flex-col gap-1 flex-nowrap">
        {!isCollapsed && (
          <div className="px-3 pb-2 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.12em]">
            Main Menu
          </div>
        )}
        
        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const isActive = location.pathname.includes(item.path);
          
          return (
            <Link
              key={item.path}
              to={item.path}
              title={isCollapsed ? t(item.labelKey) : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
                isActive 
                  ? 'text-brand-500' 
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              style={{
                background: isActive
                  ? 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))'
                  : undefined,
                border: isActive ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
                boxShadow: isActive ? '0 2px 12px rgba(99,102,241,0.12)' : undefined,
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.background = 'var(--hover-bg, rgba(99,102,241,0.06))';
                  e.currentTarget.style.borderColor = 'rgba(99,102,241,0.1)';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.background = '';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              {/* Active left-border indicator */}
              {isActive && (
                <motion.div
                  layoutId="activeNavPattern"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full"
                  style={{ background: 'linear-gradient(180deg, #6366f1, #8b5cf6)' }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              
              {/* Icon */}
              <div className={`shrink-0 transition-all duration-200 ${
                isActive ? 'scale-110' : 'group-hover:scale-110'
              }`}
                style={{
                  color: isActive ? '#6366f1' : undefined,
                  filter: isActive ? 'drop-shadow(0 0 6px rgba(99,102,241,0.5))' : undefined,
                }}
              >
                <Icon size={19} style={{ fontSize: 19 }} />
              </div>
              
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.15, delay: idx * 0.02 }}
                    className="font-medium whitespace-nowrap text-sm"
                  >
                    {t(item.labelKey)}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* Footer collapse button */}
      <div className="p-4 border-t border-[var(--border-subtle)]">
        <motion.button
          onClick={toggleSidebar}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="flex items-center justify-center w-full gap-2 p-2.5 rounded-xl text-[var(--text-secondary)] transition-all duration-200 hidden lg:flex group"
          style={{ border: '1px solid transparent' }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'var(--hover-bg)';
            e.currentTarget.style.borderColor = 'rgba(99,102,241,0.15)';
            e.currentTarget.style.color = 'var(--text-primary)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = '';
            e.currentTarget.style.borderColor = 'transparent';
            e.currentTarget.style.color = '';
          }}
        >
          <ArrowLeftToLine 
            size={17} 
            className={`transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''} group-hover:text-brand-500`}
          />
          {!isCollapsed && (
            <span className="font-medium text-sm group-hover:text-[var(--text-primary)]">Collapse</span>
          )}
        </motion.button>
      </div>
    </aside>
  );
}
