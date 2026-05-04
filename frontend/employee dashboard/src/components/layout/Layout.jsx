import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import FloatingWidget from '../ui/FloatingWidget';
import { useSidebar } from '../../context/SidebarContext';

export default function Layout() {
  const { isCollapsed } = useSidebar();

  return (
    <div className="app-layout">
      <Sidebar />
      <div className={`main-wrapper ${isCollapsed ? 'collapsed' : ''}`}>
        <Navbar />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
      <FloatingWidget />
    </div>
  );
}
