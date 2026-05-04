import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SidebarProvider } from './context/SidebarContext';
import Layout from './components/layout/Layout';
import CursorEffect from './components/ui/CursorEffect';
import Dashboard from './pages/Dashboard';
import CallAnalytics from './pages/CallAnalytics';
import MyWork from './pages/MyWork';
import Team from './pages/Team';

export default function App() {
  return (
    <ThemeProvider>
      <SidebarProvider>
        <CursorEffect />
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/call-analytics" element={<CallAnalytics />} />
              <Route path="/my-work" element={<MyWork />} />
              <Route path="/team" element={<Team />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SidebarProvider>
    </ThemeProvider>
  );
}
