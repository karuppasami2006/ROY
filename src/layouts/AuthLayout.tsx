import { Outlet } from 'react-router-dom';
import { Utensils } from 'lucide-react';

export const AuthLayout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#F7F4EF' }}>
      {/* Background accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-5" style={{ backgroundColor: '#7A1C1C' }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-5" style={{ backgroundColor: '#C9A66B' }} />
      </div>

      <div className="relative max-w-md w-full bg-white rounded-2xl p-10" style={{ boxShadow: '0 8px 48px rgba(122,28,28,0.14)', border: '1px solid rgba(122,28,28,0.08)' }}>
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-5">
            <Utensils size={20} style={{ color: '#C9A66B' }} />
            <div>
              <div className="font-serif font-bold tracking-widest uppercase text-lg leading-none" style={{ color: '#7A1C1C' }}>The Roy</div>
              <div className="text-[9px] tracking-[0.3em] uppercase" style={{ color: '#C9A66B' }}>Fine Dine Restaurant</div>
            </div>
          </div>
          <div className="gold-divider w-20 mx-auto mb-5" />
          <p className="text-sm" style={{ color: '#888' }}>Your table awaits. Sign in to continue.</p>
        </div>
        <Outlet />
      </div>
    </div>
  );
};
