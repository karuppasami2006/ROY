import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Leaf, ChevronRight, ArrowLeft } from 'lucide-react';
import { getRestaurants } from '../../services/reservation';
import { getData, STORAGE_KEYS } from '../../services/storage';
import { City } from '../../types';
import { motion } from 'motion/react';

export const Home = () => {
  const allRestaurants = getRestaurants();
  const cities = getData<City>(STORAGE_KEYS.CITIES);
  const [searchParams] = useSearchParams();
  const typeFilter = searchParams.get('type');
  const [search, setSearch] = useState('');

  const filtered = allRestaurants.filter(r => {
    const restaurantType = r.type.toLowerCase();
    const filterType = typeFilter?.toLowerCase();
    const matchesType = !filterType || (
      filterType === 'veg'
        ? (restaurantType.includes('veg') && !restaurantType.includes('non-veg'))
        : restaurantType.includes(filterType)
    );
    return matchesType && (r.name.toLowerCase().includes(search.toLowerCase()));
  });

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F9F8F6' }}>
      {/* Page Header with Premium Background */}
      <div className="relative pt-16 pb-20 px-4 overflow-hidden bg-[#0A0A0A]">
        {/* Subtle Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-all duration-1000" 
          style={{ 
            backgroundImage: `url("${
              typeFilter?.toLowerCase() === 'veg' 
                ? 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=2000' 
                : typeFilter?.toLowerCase() === 'non-veg'
                ? 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=2000'
                : 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=2000'
            }")`
          }} 
        />
        {/* Gradient Overlay for Text Readability */}
        <div className="absolute inset-0 border-b border-[rgba(201,166,107,0.1)]" style={{ background: 'linear-gradient(135deg, rgba(26,26,26,0.6) 0%, rgba(10,10,10,0.8) 100%)' }} />

        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] rounded-full opacity-10 blur-3xl" style={{ background: 'radial-gradient(circle, #C9A66B 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full opacity-10 blur-3xl" style={{ background: 'radial-gradient(circle, #7A1C1C 0%, transparent 70%)', transform: 'translate(-20%, 30%)' }} />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <Link to="/" className="inline-flex items-center text-sm font-medium mb-8 transition-colors hover:opacity-80" style={{ color: '#C9A66B' }}>
            <ArrowLeft size={16} className="mr-2" />
            Back to Selection
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
            <div className="max-w-2xl">
              <div className="inline-block px-4 py-1.5 rounded-full mb-5" style={{ backgroundColor: 'rgba(201,166,107,0.1)', border: '1px solid rgba(201,166,107,0.2)' }}>
                <p className="text-xs font-bold uppercase tracking-[0.25em]" style={{ color: '#C9A66B' }}>
                  {typeFilter ? `${typeFilter} • Fine Dining` : 'Luxury Fine Dining'}
                </p>
              </div>
              <h1 className="font-serif text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
                {typeFilter ? `Explore Our ${typeFilter} Destinations` : 'Our Restaurants'}
              </h1>
              <p className="text-base md:text-lg leading-relaxed text-white/70 max-w-xl font-light">
                THE ROY Fine Dine Restaurant — a premier dining destination in Trichy offering exquisite Indian, North Indian, and Chinese cuisine in an atmosphere of unparalleled elegance.
              </p>
            </div>
            
            {/* Elegant Search Bar */}
            <div className="relative w-full md:w-80 shrink-0">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search size={18} style={{ color: '#C9A66B' }} />
              </div>
              <input
                type="text"
                placeholder="Search branches..."
                className="w-full pl-12 pr-5 py-4 rounded-xl outline-none text-sm font-medium transition-all duration-300"
                style={{ 
                  backgroundColor: 'rgba(255,255,255,0.05)', 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  color: 'white',
                  backdropFilter: 'blur(10px)'
                }}
                onFocus={e => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.borderColor = 'rgba(201,166,107,0.4)';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(201,166,107,0.1)';
                }}
                onBlur={e => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Restaurant Grid */}
      <section className="max-w-7xl mx-auto px-4 py-16 -mt-8 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {filtered.map((res, index) => (
            <motion.div
              key={res.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6, ease: "easeOut" }}
              className="bg-white rounded-2xl overflow-hidden group transition-all duration-500 flex flex-col h-full"
              style={{ 
                boxShadow: '0 10px 40px rgba(0,0,0,0.04)', 
                border: '1px solid rgba(0,0,0,0.04)' 
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(122,28,28,0.08)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 40px rgba(0,0,0,0.04)';
              }}
            >
              {/* Image Container */}
              <div className="h-64 relative overflow-hidden">
                <img
                  src={res.image}
                  alt={res.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out"
                />
                <div className="absolute inset-0 transition-opacity duration-500" style={{ background: 'linear-gradient(to top, rgba(17,17,17,0.9) 0%, rgba(17,17,17,0.2) 50%, transparent 100%)' }} />
                
                {/* Type badge */}
                <div className="absolute top-5 left-5 px-3 py-1.5 rounded-full text-xs font-bold flex items-center space-x-2 backdrop-blur-md"
                  style={{ backgroundColor: 'rgba(255,255,255,0.95)', color: '#111', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                  <Leaf size={12} className={res.type.toLowerCase().includes('non-veg') ? 'text-red-600' : 'text-green-600'} />
                  <span className="uppercase tracking-widest text-[10px]">{res.type}</span>
                </div>

                {/* Restaurant Name over Image (Elegant style) */}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="font-serif text-2xl font-bold text-white mb-2 leading-tight">{res.name}</h3>
                  <div className="flex items-center text-white/80 text-xs font-medium tracking-wide">
                    <span style={{ color: '#C9A66B' }}>📍 {res.city}</span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex flex-col flex-grow justify-between bg-white">
                <div className="flex space-x-6 text-xs font-bold uppercase tracking-widest mb-6" style={{ color: '#888' }}>
                  <div className="flex flex-col space-y-1">
                    <span style={{ color: '#ccc' }}>Spaces</span>
                    <span style={{ color: '#111' }}>{res.partyHalls?.length || 0} Halls</span>
                  </div>
                  <div className="flex flex-col space-y-1">
                    <span style={{ color: '#ccc' }}>Capacity</span>
                    <span style={{ color: '#111' }}>{res.tables?.length || 0} Tables</span>
                  </div>
                </div>
                
                <Link
                  to={`/restaurant/${res.id}`}
                  className="mt-auto flex items-center justify-center space-x-2 w-full py-4 rounded-xl text-sm font-bold tracking-wide transition-all duration-300"
                  style={{ 
                    backgroundColor: 'transparent', 
                    color: '#7A1C1C',
                    border: '1.5px solid rgba(122,28,28,0.2)'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.backgroundColor = '#7A1C1C';
                    e.currentTarget.style.color = 'white';
                    e.currentTarget.style.borderColor = '#7A1C1C';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#7A1C1C';
                    e.currentTarget.style.borderColor = 'rgba(122,28,28,0.2)';
                  }}
                >
                  <span className="uppercase text-xs tracking-[0.2em]">Reservation</span>
                  <ChevronRight size={16} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-32 rounded-3xl border border-dashed mt-8" style={{ borderColor: 'rgba(122,28,28,0.2)', backgroundColor: 'white' }}>
            <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 bg-gray-50 border" style={{ borderColor: 'rgba(201,166,107,0.2)' }}>
              <Search size={40} style={{ color: '#C9A66B' }} />
            </div>
            <h3 className="font-serif text-3xl font-bold mb-3" style={{ color: '#111' }}>No locations found</h3>
            <p className="max-w-md mx-auto text-base" style={{ color: '#666' }}>
              We couldn't find any {typeFilter} dining locations matching your search criteria.
            </p>
          </motion.div>
        )}
      </section>
    </div>
  );
};
