import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import { useTheme } from '../../context/ThemeContext';

import { HiOutlineBars3, HiOutlineMagnifyingGlass, HiOutlineMoon, HiOutlineSun } from 'react-icons/hi2';

export default function UnifiedNavbar() {
  const { user, logout } = useAuth();
  const { isCollapsed, toggleMobileSidebar } = useSidebar();
  const { theme, toggleTheme } = useTheme();
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header 
      className={`fixed top-0 right-0 h-[64px] z-50 transition-all duration-300 flex items-center justify-between px-4 lg:px-8 w-full ${
        isCollapsed ? 'lg:w-[calc(100%-72px)]' : 'lg:w-[calc(100%-260px)]'
      }`}
      style={{
        background: 'var(--bg-navbar, var(--glass-bg))',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid var(--border-subtle)',
        boxShadow: '0 1px 0 var(--border-subtle), 0 4px 24px rgba(0,0,0,0.04)',
      }}
    >
      {/* Bottom gradient line */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px]"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.25), rgba(6,182,212,0.15), transparent)' }}
      />

      {/* Left side */}
      <div className="flex items-center gap-3 flex-1">
        <motion.button 
          whileTap={{ scale: 0.92 }}
          onClick={toggleMobileSidebar}
          className="p-2 -ml-1 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden transition-all"
          style={{ border: '1px solid transparent' }}
          onMouseEnter={e => { e.currentTarget.style.background='var(--hover-bg)'; e.currentTarget.style.borderColor='rgba(99,102,241,0.15)'; }}
          onMouseLeave={e => { e.currentTarget.style.background=''; e.currentTarget.style.borderColor='transparent'; }}
        >
          <HiOutlineBars3 size={22} />
        </motion.button>

        {/* Search bar */}
        <div className="relative hidden md:block w-72">
          <HiOutlineMagnifyingGlass 
            className="absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-200" 
            size={16}
            style={{ color: searchFocused ? '#6366f1' : 'var(--text-tertiary, var(--text-muted))' }}
          />
          <input 
            type="text" 
            placeholder="Search anything..." 
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full pl-9 pr-4 py-2 text-sm text-[var(--text-primary)] transition-all duration-250 outline-none"
            style={{
              background: searchFocused ? 'var(--emp-bg-card, var(--glass-bg))' : 'var(--bg-input, rgba(99,102,241,0.04))',
              border: searchFocused
                ? '1px solid rgba(99,102,241,0.5)'
                : '1px solid var(--border-color)',
              borderRadius: '12px',
              boxShadow: searchFocused
                ? '0 0 0 3px rgba(99,102,241,0.12), 0 0 20px rgba(99,102,241,0.08)'
                : 'none',
              backdropFilter: 'blur(8px)',
            }}
          />
          {/* Search glow line */}
          <AnimatePresence>
            {searchFocused && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                exit={{ scaleX: 0 }}
                className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full"
                style={{ background: 'linear-gradient(90deg, #6366f1, #8b5cf6)' }}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-1 lg:gap-2 shrink-0">

        {/* Theme toggle */}
        <motion.button 
          onClick={toggleTheme}
          whileHover={{ scale: 1.08, rotate: theme === 'dark' ? 20 : -20 }}
          whileTap={{ scale: 0.92 }}
          className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-brand-500 transition-all focus:outline-none"
          style={{ border: '1px solid transparent' }}
          onMouseEnter={e => { e.currentTarget.style.background='var(--hover-bg)'; e.currentTarget.style.borderColor='rgba(99,102,241,0.15)'; }}
          onMouseLeave={e => { e.currentTarget.style.background=''; e.currentTarget.style.borderColor='transparent'; }}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={theme}
              initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
              transition={{ duration: 0.2 }}
            >
              {theme === 'dark' ? <HiOutlineSun size={19} /> : <HiOutlineMoon size={19} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        
        {/* Divider */}
        <div className="w-px h-7 mx-1 hidden sm:block"
          style={{ background: 'linear-gradient(180deg, transparent, var(--border-subtle), transparent)' }}
        />

        {/* User profile */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="flex items-center gap-2.5 pl-1 pr-2 py-1.5 rounded-2xl cursor-pointer transition-all duration-200"
          style={{ border: '1px solid transparent' }}
          onMouseEnter={e => { e.currentTarget.style.background='var(--hover-bg)'; e.currentTarget.style.borderColor='rgba(99,102,241,0.15)'; }}
          onMouseLeave={e => { e.currentTarget.style.background=''; e.currentTarget.style.borderColor='transparent'; }}
        >
          {/* Avatar with ring glow */}
          <div className="relative">
            <div 
              className="w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1, #8b5cf6)' }}
            >
              {user?.full_name?.[0]?.toUpperCase() || 'U'}
            </div>
            {/* Online indicator */}
            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2"
              style={{ borderColor: 'var(--bg-navbar, var(--surface))', boxShadow: '0 0 6px rgba(52,211,153,0.6)' }}
            />
          </div>

          <div className="hidden sm:flex flex-col">
            <span className="text-[13px] font-semibold text-[var(--text-primary)] leading-tight">
              {user?.full_name || 'User'}
            </span>
            <span className="text-[10.5px] text-[var(--text-muted)] capitalize font-medium">
              {user?.role || 'Admin'}
            </span>
          </div>
        </motion.div>

        {/* Disconnect button */}
        <motion.button 
          onClick={logout}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="ml-1 px-3 py-1.5 text-sm font-semibold rounded-xl transition-all duration-200"
          style={{
            background: 'rgba(239,68,68,0.08)',
            color: '#ef4444',
            border: '1px solid rgba(239,68,68,0.2)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'linear-gradient(135deg, #dc2626, #ef4444)';
            e.currentTarget.style.color = '#fff';
            e.currentTarget.style.borderColor = 'transparent';
            e.currentTarget.style.boxShadow = '0 4px 16px rgba(239,68,68,0.35)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.08)';
            e.currentTarget.style.color = '#ef4444';
            e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)';
            e.currentTarget.style.boxShadow = '';
          }}
        >
          Disconnect
        </motion.button>
      </div>
    </header>
  );
}
