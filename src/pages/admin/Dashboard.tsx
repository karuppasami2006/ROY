import { Utensils, Users, CalendarCheck, Clock } from 'lucide-react';
import { getRestaurants, getReservations } from '../../services/reservation';
import { getData, STORAGE_KEYS } from '../../services/storage';
import { User } from '../../types';

export const AdminDashboard = () => {
  const restaurants = getRestaurants();
  const reservations = getReservations();
  const users = getData<User>(STORAGE_KEYS.USERS);
  const managers = users.filter(u => u.role === 'MANAGER');

  const stats = [
    { label: 'Total Restaurants', value: restaurants.length, icon: Utensils },
    { label: 'Total Managers', value: managers.length, icon: Users },
    { label: 'Total Reservations', value: reservations.length, icon: CalendarCheck },
    { label: "Today's Reservations", value: reservations.filter(r => r.date === new Date().toISOString().split('T')[0]).length, icon: Clock },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Premium Header */}
      <div className="relative rounded-2xl overflow-hidden bg-[#111] p-8 md:p-10" style={{ boxShadow: '0 10px 40px rgba(122,28,28,0.15)' }}>
        <div className="absolute inset-0 opacity-40 bg-cover bg-center" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=2000")' }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/90 via-[#0a0a0a]/60 to-transparent" />
        
        <div className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] mb-2" style={{ color: '#C9A66B' }}>Executive Portal</p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-white mb-4">System Overview</h2>
          <div className="gold-divider w-20" />
        </div>
      </div>

      {/* Premium Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className="relative p-6 rounded-2xl flex items-center space-x-5 transition-all duration-300 overflow-hidden group"
            style={{ backgroundColor: '#1A1A1A', border: '1px solid rgba(201,166,107,0.15)', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.borderColor = 'rgba(201,166,107,0.4)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(201,166,107,0.1)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = 'rgba(201,166,107,0.15)';
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.2)';
            }}
          >
            <div className="p-4 rounded-xl relative z-10" style={{ backgroundColor: 'rgba(201,166,107,0.08)', border: '1px solid rgba(201,166,107,0.2)' }}>
              <stat.icon size={24} style={{ color: '#C9A66B' }} />
            </div>
            <div className="z-10 relative">
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: '#999' }}>{stat.label}</p>
              <p className="font-serif text-3xl font-bold text-white">{stat.value}</p>
            </div>
            {/* Subtle accent glow */}
            <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full blur-3xl transition-opacity duration-500" 
                 style={{ backgroundColor: '#C9A66B', opacity: 0.03 }}
                 onMouseEnter={e => (e.currentTarget.style.opacity = '0.1')}
                 onMouseLeave={e => (e.currentTarget.style.opacity = '0.03')} />
          </div>
        ))}
      </div>

      {/* Ledger Table */}
      <div className="bg-[#111] rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(201,166,107,0.15)', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
        <div className="px-8 py-6 border-b flex items-center justify-between" style={{ borderColor: 'rgba(201,166,107,0.1)' }}>
          <div>
            <h2 className="font-serif text-xl font-bold text-white">Recent Reservations Ledger</h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: '#888' }}>LATEST BOOKINGS ACROSS ALL BRANCHES</p>
          </div>
          <div className="hidden sm:block gold-divider w-12" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr style={{ backgroundColor: 'rgba(201,166,107,0.05)' }}>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest" style={{ color: '#C9A66B' }}>Patron</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest" style={{ color: '#C9A66B' }}>Venue</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest" style={{ color: '#C9A66B' }}>Date & Time</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest" style={{ color: '#C9A66B' }}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'rgba(201,166,107,0.05)' }}>
              {reservations.slice(0, 5).map((res) => (
                <tr key={res.id} className="transition-colors duration-300 group" style={{ cursor: 'default' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(201,166,107,0.03)')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
                  <td className="px-8 py-5">
                    <p className="font-serif font-bold text-base text-white group-hover:text-[#C9A66B] transition-colors">{res.customerName}</p>
                    <p className="text-xs mt-1" style={{ color: '#888' }}>{res.customerPhone}</p>
                  </td>
                  <td className="px-8 py-5 text-sm" style={{ color: '#ccc' }}>
                    {restaurants.find(r => r.id === res.restaurantId)?.name}
                  </td>
                  <td className="px-8 py-5 text-sm" style={{ color: '#ccc' }}>
                    {res.date} <span className="mx-2 text-[#666]">•</span> <span style={{ color: '#C9A66B' }}>{res.timeSlot}</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest" style={{
                      backgroundColor: 'transparent',
                      border: `1px solid ${res.status === 'Approved' || res.status === 'Confirmed' ? 'rgba(34,197,94,0.4)' : res.status === 'Pending' ? 'rgba(201,166,107,0.4)' : 'rgba(239,68,68,0.4)'}`,
                      color: res.status === 'Approved' || res.status === 'Confirmed' ? '#4ade80' : res.status === 'Pending' ? '#C9A66B' : '#f87171'
                    }}>
                      {res.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
