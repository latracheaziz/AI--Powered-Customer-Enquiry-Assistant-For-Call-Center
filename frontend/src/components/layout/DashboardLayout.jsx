import { Outlet } from 'react-router-dom';
import UnifiedSidebar from './UnifiedSidebar';
import UnifiedNavbar from './UnifiedNavbar';
import { useSidebar } from '../../context/SidebarContext';

export default function DashboardLayout() {
  const { isCollapsed, isMobileOpen, closeMobileSidebar } = useSidebar();

  return (
    <div className="app-layout" style={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      <UnifiedSidebar />

      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 z-[99] lg:hidden backdrop-blur-sm transition-opacity ${isMobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={closeMobileSidebar}
      />

      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 w-full ${isCollapsed ? 'lg:ml-[72px]' : 'lg:ml-[260px]'}`}>
        <UnifiedNavbar />
        
        <main className="flex-1 p-4 lg:p-8 mt-[64px] relative z-0" style={{ backgroundColor: 'var(--bg-primary)' }}>
          <div className="max-w-[1600px] mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
