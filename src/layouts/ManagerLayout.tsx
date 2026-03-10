import { Link, useNavigate, Outlet } from 'react-router-dom';
import { LayoutDashboard, Box, CalendarCheck, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { logout } from '../services/auth';
import { useAuth } from '../hooks/useAuth';

export const ManagerLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/manager' },
    { label: 'Spaces', icon: Box, path: '/manager/spaces' },
    { label: 'Reservations', icon: CalendarCheck, path: '/manager/reservations' },
  ];

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#F7F4EF' }}>
      {/* Sidebar */}
      <aside
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} transition-all duration-300 flex flex-col`}
        style={{ backgroundColor: '#7A1C1C' }}
      >
        <div className="p-5 flex items-center justify-between border-b border-white/10">
          {isSidebarOpen && (
            <div>
              <div className="font-serif font-bold tracking-widest uppercase" style={{ color: '#C9A66B', fontSize: '1rem' }}>The Roy</div>
              <div className="text-[9px] tracking-[0.2em] uppercase mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>Manager Panel</div>
            </div>
          )}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1.5 rounded-lg transition-colors text-white/50 hover:text-white hover:bg-white/10">
            {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <div className="gold-divider mx-4" />

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center space-x-3 p-3 rounded-xl transition-all text-white/70 hover:text-white hover:bg-white/10"
            >
              <item.icon size={18} style={{ color: '#C9A66B' }} />
              {isSidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 p-3 w-full rounded-xl transition-colors text-red-200/60 hover:text-red-200 hover:bg-red-900/30"
          >
            <LogOut size={18} />
            {isSidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm" style={{ borderColor: 'rgba(122,28,28,0.1)' }}>
          <h1 className="font-serif font-bold text-lg" style={{ color: '#7A1C1C' }}>Manager Dashboard</h1>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-400 font-medium">Welcome, {user?.name}</span>
            <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm" style={{ backgroundColor: '#C9A66B', color: '#7A1C1C' }}>
              M
            </div>
          </div>
        </header>
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
