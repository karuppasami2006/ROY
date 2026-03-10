import { Link, useNavigate, Outlet } from 'react-router-dom';
import { LogOut, Calendar, Utensils, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { logout } from '../services/auth';
import { useEffect, useState } from 'react';
import { getReservations } from '../services/reservation';
import { differenceInMinutes, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';

export const CustomerLayout = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [reminder, setReminder] = useState<string | null>(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const checkReminders = () => {
      const guestId = localStorage.getItem('dine_reserve_guest_id');
      const currentCustomerId = user?.id || guestId;
      if (!currentCustomerId) return;
      const reservations = getReservations().filter(r => r.customerId === currentCustomerId && r.status === 'Approved');
      const now = new Date();
      for (const res of reservations) {
        const resDate = parseISO(`${res.date}T${res.timeSlot}`);
        const diff = differenceInMinutes(resDate, now);
        if (diff > 0 && diff <= 120) {
          setReminder(`Your reservation is in ${Math.floor(diff / 60)}h ${diff % 60}m!`);
          break;
        }
      }
    };
    checkReminders();
    const interval = setInterval(checkReminders, 60000);
    return () => clearInterval(interval);
  }, [user]);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#F7F4EF' }}>
      {/* Navbar */}
      <nav style={{ backgroundColor: '#7A1C1C' }} className="sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <Utensils size={22} style={{ color: '#C9A66B' }} />
              <div className="leading-tight">
                <div className="text-white font-serif font-bold tracking-widest text-base uppercase">The Roy</div>
                <div className="text-xs tracking-[0.25em] uppercase" style={{ color: '#C9A66B', fontSize: '9px' }}>Fine Dine Restaurant</div>
              </div>
            </Link>

            {/* Right side */}
            <div className="flex items-center space-x-4">
              {isAuthenticated && (
                <div className="flex items-center space-x-3 pl-4 border-l border-white/20">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm" style={{ backgroundColor: '#C9A66B', color: '#7A1C1C' }}>
                      {user?.name[0]}
                    </div>
                    <span className="text-sm font-medium text-white/90 hidden sm:block">{user?.name}</span>
                  </div>
                  <button onClick={handleLogout} className="text-white/50 hover:text-white transition-colors">
                    <LogOut size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Gold divider */}
      <div className="gold-divider" />

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer style={{ backgroundColor: '#111111' }} className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-center md:text-left">
              <h4 className="font-serif font-bold tracking-widest uppercase" style={{ color: '#C9A66B', fontSize: '1.1rem' }}>THE ROY</h4>
              <p className="text-xs mt-1 tracking-widest uppercase" style={{ color: 'rgba(255,255,255,0.4)' }}>Fine Dine Restaurant • Trichy</p>
            </div>
            <div className="gold-divider w-24 hidden md:block" />
            <div className="flex space-x-8">
              <Link to="/login" className="text-xs font-semibold uppercase tracking-widest transition-colors" style={{ color: 'rgba(255,255,255,0.4)' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#C9A66B')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}>
                Staff Login
              </Link>
              <Link to="/admin" className="text-xs font-semibold uppercase tracking-widest transition-colors" style={{ color: 'rgba(255,255,255,0.4)' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#C9A66B')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}>
                Admin Panel
              </Link>
            </div>
            <div className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
              &copy; {new Date().getFullYear()} THE ROY Fine Dine. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {/* Reminder Toast */}
      <AnimatePresence>
        {reminder && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 right-8 text-white p-5 rounded-2xl shadow-roy-lg flex items-center space-x-4 z-[100]"
            style={{ backgroundColor: '#7A1C1C', border: '1px solid #C9A66B' }}
          >
            <div className="p-2 rounded-full" style={{ backgroundColor: 'rgba(201,166,107,0.2)' }}>
              <Calendar size={20} style={{ color: '#C9A66B' }} />
            </div>
            <div>
              <p className="font-bold font-serif" style={{ color: '#C9A66B' }}>Reminder</p>
              <p className="text-sm text-white/80">{reminder}</p>
            </div>
            <button onClick={() => setReminder(null)} className="p-1 rounded hover:bg-white/10 text-white/60">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
