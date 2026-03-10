import { CalendarCheck, Clock, Box, Users } from 'lucide-react';
import { getReservations, getRestaurants } from '../../services/reservation';
import { useAuth } from '../../hooks/useAuth';

export const ManagerDashboard = () => {
  const { user } = useAuth();
  const restaurant = getRestaurants().find(r => r.id === user?.restaurantId);
  const reservations = getReservations().filter(r => r.restaurantId === user?.restaurantId);
  const today = new Date().toISOString().split('T')[0];
  const todayReservations = reservations.filter(r => r.date === today);
  const pendingReservations = reservations.filter(r => r.status === 'Pending');

  const stats = [
    { label: "Today's Bookings", value: todayReservations.length, icon: CalendarCheck, gold: false },
    { label: 'Pending Requests', value: pendingReservations.length, icon: Clock, gold: true },
    { label: 'Total Spaces', value: (restaurant?.partyHalls?.length || 0) + (restaurant?.tables?.length || 0), icon: Box, gold: false },
    { label: 'Total Guests Today', value: todayReservations.reduce((acc, curr) => acc + curr.guests, 0), icon: Users, gold: true },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Premium Header */}
      <div className="relative rounded-2xl overflow-hidden bg-[#111] p-8 md:p-10" style={{ boxShadow: '0 10px 40px rgba(122,28,28,0.15)' }}>
        <div className="absolute inset-0 opacity-40 bg-cover bg-center" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=2000")' }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/90 via-[#0a0a0a]/60 to-transparent" />
        
        <div className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] mb-2" style={{ color: '#C9A66B' }}>
            {restaurant?.city} <span className="mx-2 opacity-50">•</span> {restaurant?.type}
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-white mb-4">{restaurant?.name} Portal</h2>
          <div className="gold-divider w-20" />
        </div>
      </div>

      {/* Premium Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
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
            <div className="p-4 rounded-xl relative z-10" style={{ backgroundColor: stat.gold ? 'rgba(201,166,107,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${stat.gold ? 'rgba(201,166,107,0.3)' : 'rgba(255,255,255,0.05)'}` }}>
              <stat.icon size={24} style={{ color: stat.gold ? '#C9A66B' : '#ccc' }} />
            </div>
            <div className="z-10 relative">
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: '#999' }}>{stat.label}</p>
              <p className="font-serif text-3xl font-bold text-white">{stat.value}</p>
            </div>
            {/* Subtle accent glow */}
            <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full blur-3xl transition-opacity duration-500" 
                 style={{ backgroundColor: stat.gold ? '#C9A66B' : '#ffffff', opacity: 0.03 }}
                 onMouseEnter={e => (e.currentTarget.style.opacity = '0.08')}
                 onMouseLeave={e => (e.currentTarget.style.opacity = '0.03')} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Reservation Log (Today's Schedule) */}
        <div className="bg-[#111] rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(201,166,107,0.15)', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
          <div className="px-8 py-6 border-b flex items-center justify-between" style={{ borderColor: 'rgba(201,166,107,0.1)' }}>
            <div>
              <h2 className="font-serif text-xl font-bold text-white">Daily Reservation Log</h2>
              <p className="text-xs tracking-widest mt-1" style={{ color: '#888' }}>MAITRE D' SCHEDULE FOR TODAY</p>
            </div>
            <span className="text-xs font-bold uppercase tracking-widest px-4 py-2 rounded border" style={{ backgroundColor: 'rgba(201,166,107,0.05)', borderColor: 'rgba(201,166,107,0.2)', color: '#C9A66B' }}>
              {today}
            </span>
          </div>
          <div className="p-6 space-y-3">
            {todayReservations.length > 0 ? todayReservations.map(res => (
              <div key={res.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-xl transition-all border group" 
                   style={{ backgroundColor: '#1A1A1A', borderColor: 'rgba(201,166,107,0.05)' }}
                   onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(201,166,107,0.2)')}
                   onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(201,166,107,0.05)')}>
                <div className="flex items-center space-x-5 mb-3 sm:mb-0">
                  <div className="text-center shrink-0 w-16">
                    <p className="font-serif text-xl font-bold" style={{ color: '#C9A66B' }}>{res.timeSlot}</p>
                  </div>
                  <div className="h-10 w-px bg-white/10 hidden sm:block"></div>
                  <div>
                    <p className="font-serif text-lg font-bold text-white group-hover:text-[#C9A66B] transition-colors">{res.customerName}</p>
                    <p className="text-xs mt-1 uppercase tracking-wider" style={{ color: '#888' }}>{res.guests} Guests • {res.customerPhone}</p>
                  </div>
                </div>
                <div className="sm:text-right flex sm:flex-col justify-between sm:justify-center items-center sm:items-end">
                  <p className="text-sm font-semibold capitalize" style={{ color: '#ccc' }}>
                    <span style={{ color: '#C9A66B' }}>{res.spaceType}</span> {res.spaceId}
                  </p>
                  <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded border mt-2" style={{
                    backgroundColor: 'transparent',
                    borderColor: res.status === 'Approved' || res.status === 'Confirmed' ? 'rgba(34,197,94,0.4)' : 'rgba(201,166,107,0.4)',
                    color: res.status === 'Approved' || res.status === 'Confirmed' ? '#4ade80' : '#C9A66B'
                  }}>
                    {res.status}
                  </span>
                </div>
              </div>
            )) : (
              <div className="text-center py-16">
                <p className="text-sm font-serif italic" style={{ color: '#888' }}>The schedule is currently clear for today.</p>
              </div>
            )}
          </div>
        </div>

        {/* Space Capacity (Availability) */}
        <div className="bg-[#111] rounded-2xl overflow-hidden h-fit" style={{ border: '1px solid rgba(201,166,107,0.15)', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
          <div className="px-8 py-6 border-b flex items-center justify-between" style={{ borderColor: 'rgba(201,166,107,0.1)' }}>
            <div>
              <h2 className="font-serif text-xl font-bold text-white">Venue Capacities</h2>
              <p className="text-xs tracking-widest mt-1" style={{ color: '#888' }}>DINING SPACES & ACCOMMODATIONS</p>
            </div>
            <div className="hidden sm:block gold-divider w-12" />
          </div>
          <div className="p-8 space-y-8">
            {/* Party Halls */}
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-4 flex items-center" style={{ color: '#999' }}>
                Private Party Halls
                <div className="ml-4 h-px flex-grow" style={{ background: 'linear-gradient(to right, rgba(201,166,107,0.3), transparent)' }}></div>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {restaurant?.partyHalls?.map(hall => (
                  <div key={hall.id} className="p-4 rounded-xl border flex flex-col transition-colors group" 
                       style={{ borderColor: 'rgba(255,255,255,0.05)', backgroundColor: '#1A1A1A' }}
                       onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(201,166,107,0.3)')}
                       onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)')}>
                    <span className="text-base font-serif font-bold text-white mb-2">{hall.name}</span>
                    <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: '#C9A66B' }}>Up to {hall.capacity} Guests</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Tables */}
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-4 flex items-center" style={{ color: '#999' }}>
                Dining Tables
                <div className="ml-4 h-px flex-grow" style={{ background: 'linear-gradient(to right, rgba(201,166,107,0.3), transparent)' }}></div>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {restaurant?.tables?.map(table => (
                  <div key={table.id} className="p-3 rounded-lg border text-center transition-colors group" 
                       style={{ borderColor: 'rgba(255,255,255,0.05)', backgroundColor: '#1A1A1A' }}
                       onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(201,166,107,0.3)')}
                       onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)')}>
                    <span className="block text-sm font-serif font-bold text-white mb-1 group-hover:text-[#C9A66B]">{table.name}</span>
                    <span className="block text-[10px] font-semibold" style={{ color: '#888' }}>{table.capacity} Seats</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
