import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Leaf, Users, Calendar, Clock, CheckCircle2, AlertCircle, ChevronRight, Utensils } from 'lucide-react';
import { getRestaurants, addReservation, getAlternativeSlots } from '../../services/reservation';
import { sendWhatsAppNotification, generateReservationMessage } from '../../utils/notifications';
import { useAuth } from '../../hooks/useAuth';
import { Restaurant, DiningSpace, Reservation } from '../../types';
import { motion, AnimatePresence } from 'motion/react';

const ROY = {
  maroon: '#7A1C1C',
  maroonDark: '#5a1212',
  gold: '#C9A66B',
  goldDark: '#a88a52',
  cream: '#F7F4EF',
  black: '#111111',
  text: '#222222',
};

export const RestaurantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const restaurant = getRestaurants().find(r => r.id === id);

  const [selectedSpace, setSelectedSpace] = useState<DiningSpace | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('19:00');
  const [guests, setGuests] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [alternatives, setAlternatives] = useState<any[]>([]);
  const [isSuccess, setIsSuccess] = useState<Reservation | null>(null);
  const [specialRequest, setSpecialRequest] = useState('');
  const [whatsappStatus, setWhatsappStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [guestInfo, setGuestInfo] = useState({ name: '', phone: '' });

  if (!restaurant) return <div className="p-20 text-center font-serif text-2xl" style={{ color: ROY.maroon }}>Restaurant not found.</div>;

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpace) { setError('Please select a dining space.'); return; }

    let customerId = user?.id;
    if (!customerId) {
      customerId = localStorage.getItem('dine_reserve_guest_id');
      if (!customerId) {
        customerId = `guest_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('dine_reserve_guest_id', customerId);
      }
    }

    const customerName = user?.name || guestInfo.name;
    const customerPhone = user?.phone || guestInfo.phone;

    if (!customerName || !customerPhone) { setError('Please provide your name and phone number.'); return; }
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(customerPhone)) { setError('Please enter a valid 10-digit mobile number.'); return; }

    try {
      const res = addReservation({ restaurantId: restaurant.id, spaceId: selectedSpace.id, spaceType: selectedSpace.type, customerId, customerName, customerPhone, date, timeSlot, guests, specialRequest: specialRequest || undefined });
      setIsSuccess(res);
      setError(null);
      setAlternatives([]);
      const message = generateReservationMessage(res, restaurant.name);
      setWhatsappStatus('sending');
      sendWhatsAppNotification(customerPhone, message).then(result => {
        setWhatsappStatus(result.success ? 'sent' : 'failed');
      });
    } catch (err: any) {
      setError(err.message);
      const alts = getAlternativeSlots(restaurant.id, date, timeSlot);
      setAlternatives(alts);
    }
  };

  const timeSlots = ['12:00', '13:00', '14:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

  const inputStyle = {
    width: '100%', padding: '10px 16px', borderRadius: '10px',
    border: `1.5px solid rgba(122,28,28,0.2)`, outline: 'none',
    fontFamily: 'Poppins, sans-serif', fontSize: '14px', color: ROY.text,
    backgroundColor: ROY.cream,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

        {/* Left: Restaurant Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Hero Image */}
          <div className="relative h-96 rounded-2xl overflow-hidden" style={{ boxShadow: '0 8px 48px rgba(122,28,28,0.18)' }}>
            <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(17,17,17,0.85) 0%, rgba(17,17,17,0.2) 60%, transparent 100%)' }} />
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <div className="flex items-center space-x-3 mb-3">
                <span className="px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1.5 backdrop-blur-sm" style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
                  <Leaf size={12} className={restaurant.type.toLowerCase().includes('non-veg') ? 'text-red-400' : 'text-green-400'} />
                  <span className="uppercase tracking-wider">{restaurant.type}</span>
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: ROY.gold, color: ROY.black }}>
                  {restaurant.city}
                </span>
              </div>
              <h1 className="font-serif text-4xl md:text-5xl font-bold text-white">{restaurant.name}</h1>
              <div className="flex items-center text-white/60 mt-3 text-sm">
                <MapPin size={16} className="mr-2" style={{ color: ROY.gold }} />
                <span>Fine Dining in {restaurant.city}</span>
              </div>
            </div>
          </div>

          {/* Spaces Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Party Halls */}
            <div className="bg-white rounded-2xl p-7" style={{ boxShadow: '0 2px 20px rgba(122,28,28,0.08)', border: '1px solid rgba(122,28,28,0.06)' }}>
              <h3 className="font-serif text-xl font-bold mb-5 flex items-center" style={{ color: ROY.maroon }}>
                <Users size={20} className="mr-3" style={{ color: ROY.gold }} />Party Halls
              </h3>
              <div className="space-y-3">
                {restaurant.partyHalls?.map(hall => (
                  <button key={hall.id} onClick={() => setSelectedSpace(hall)}
                    className="w-full p-4 rounded-xl border-2 transition-all flex justify-between items-center text-left"
                    style={{
                      borderColor: selectedSpace?.id === hall.id ? ROY.maroon : 'rgba(122,28,28,0.1)',
                      backgroundColor: selectedSpace?.id === hall.id ? 'rgba(122,28,28,0.05)' : ROY.cream,
                    }}>
                    <div>
                      <p className="font-semibold text-sm" style={{ color: ROY.black }}>{hall.name}</p>
                      <p className="text-xs mt-0.5" style={{ color: '#888' }}>Capacity: {hall.capacity} Guests</p>
                    </div>
                    {selectedSpace?.id === hall.id && <CheckCircle2 size={20} style={{ color: ROY.maroon }} />}
                  </button>
                ))}
              </div>
            </div>

            {/* Tables */}
            <div className="bg-white rounded-2xl p-7" style={{ boxShadow: '0 2px 20px rgba(122,28,28,0.08)', border: '1px solid rgba(122,28,28,0.06)' }}>
              <h3 className="font-serif text-xl font-bold mb-5 flex items-center" style={{ color: ROY.maroon }}>
                <Utensils size={20} className="mr-3" style={{ color: ROY.gold }} />Tables
              </h3>
              <div className="space-y-3">
                {restaurant.tables?.map(table => (
                  <button key={table.id} onClick={() => setSelectedSpace(table)}
                    className="w-full p-4 rounded-xl border-2 transition-all flex justify-between items-center text-left"
                    style={{
                      borderColor: selectedSpace?.id === table.id ? ROY.maroon : 'rgba(122,28,28,0.1)',
                      backgroundColor: selectedSpace?.id === table.id ? 'rgba(122,28,28,0.05)' : ROY.cream,
                    }}>
                    <div>
                      <p className="font-semibold text-sm" style={{ color: ROY.black }}>{table.name}</p>
                      <p className="text-xs mt-0.5" style={{ color: '#888' }}>Capacity: {table.capacity} Guests</p>
                    </div>
                    {selectedSpace?.id === table.id && <CheckCircle2 size={20} style={{ color: ROY.maroon }} />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Signature Menu Section */}
          <div className="mt-12 pt-10 border-t" style={{ borderColor: 'rgba(122,28,28,0.1)' }}>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] mb-1" style={{ color: ROY.gold }}>Chef's Recommendations</p>
                <h2 className="font-serif text-3xl font-bold" style={{ color: ROY.maroon }}>Signature Dishes</h2>
              </div>
              <div className="hidden sm:block h-[1px] flex-grow ml-8" style={{ background: 'linear-gradient(to right, rgba(201,166,107,0.5), transparent)' }} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {restaurant.type.toLowerCase().includes('non-veg') ? (
                // Authentic Non-Veg Data from The Roy Restaurant
                <>
                  <motion.div whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(122,28,28,0.12)' }} className="bg-white rounded-2xl p-5 flex space-x-4 border transition-all duration-300" style={{ borderColor: 'rgba(122,28,28,0.06)' }}>
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                      <img src="https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=200&q=80" alt="Tandoori Mutton Dry" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-serif font-bold text-base" style={{ color: ROY.black }}>Tandoori Mutton Dry</h4>
                        <span className="text-xs font-bold px-2 py-0.5 rounded text-white whitespace-nowrap ml-2" style={{ backgroundColor: ROY.maroon }}>Signature</span>
                      </div>
                      <p className="text-xs leading-relaxed text-gray-500 mb-2">Our celebrated pan-asian specialty, rich in flavor and spices.</p>
                      <p className="text-xs font-semibold" style={{ color: ROY.gold }}>South Indian / Chettinad</p>
                    </div>
                  </motion.div>

                  <motion.div whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(122,28,28,0.12)' }} className="bg-white rounded-2xl p-5 flex space-x-4 border transition-all duration-300" style={{ borderColor: 'rgba(122,28,28,0.06)' }}>
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                      <img src="https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=200&q=80" alt="Misoyaki Butterfish" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-serif font-bold text-base" style={{ color: ROY.black }}>Misoyaki Butterfish</h4>
                        <span className="text-xs font-bold px-2 py-0.5 rounded text-white whitespace-nowrap ml-2" style={{ backgroundColor: ROY.gold }}>Exquisite</span>
                      </div>
                      <p className="text-xs leading-relaxed text-gray-500 mb-2">A luxurious pan-asian delicacy with buttery texture and umami glaze.</p>
                      <p className="text-xs font-semibold" style={{ color: ROY.gold }}>Pan-Asian Seafood</p>
                    </div>
                  </motion.div>

                  <motion.div whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(122,28,28,0.12)' }} className="bg-white rounded-2xl p-5 flex space-x-4 border transition-all duration-300" style={{ borderColor: 'rgba(122,28,28,0.06)' }}>
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                      <img src="https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=200&q=80" alt="Special Tandoor Platter" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-base mb-1" style={{ color: ROY.black }}>Special Tandoor Platter</h4>
                      <p className="text-xs leading-relaxed text-gray-500 mb-2">Tandoori Chicken, Mutton Seekh Kebab, and assorted roasted delicacies.</p>
                      <p className="text-xs font-semibold" style={{ color: ROY.gold }}>Indian Appetizers</p>
                    </div>
                  </motion.div>
                  
                  <motion.div whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(122,28,28,0.12)' }} className="bg-white rounded-2xl p-5 flex space-x-4 border transition-all duration-300" style={{ borderColor: 'rgba(122,28,28,0.06)' }}>
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                      <img src="https://images.unsplash.com/photo-1564834724105-918b73d1b9e0?auto=format&fit=crop&w=200&q=80" alt="Thai Chicken Satay" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-base mb-1" style={{ color: ROY.black }}>Thai Chicken Satay</h4>
                      <p className="text-xs leading-relaxed text-gray-500 mb-2">Grilled to perfection with wok-flashed garlic pepper notes.</p>
                      <p className="text-xs font-semibold" style={{ color: ROY.gold }}>Thai Starters</p>
                    </div>
                  </motion.div>
                </>
              ) : (
                // Elegant Veg Alternatives
                <>
                  <motion.div whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(122,28,28,0.12)' }} className="bg-white rounded-2xl p-5 flex space-x-4 border transition-all duration-300" style={{ borderColor: 'rgba(122,28,28,0.06)' }}>
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                      <img src="https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=200&q=80" alt="Paneer Tikka Platter" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-serif font-bold text-base" style={{ color: ROY.black }}>Paneer Tikka Platter</h4>
                        <span className="text-xs font-bold px-2 py-0.5 rounded text-white whitespace-nowrap ml-2" style={{ backgroundColor: ROY.maroon }}>Signature</span>
                      </div>
                      <p className="text-xs leading-relaxed text-gray-500 mb-2">Char-grilled cottage cheese marinated in rich Awadhi spices.</p>
                      <p className="text-xs font-semibold" style={{ color: ROY.gold }}>Indian Appetizers</p>
                    </div>
                  </motion.div>

                  <motion.div whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(122,28,28,0.12)' }} className="bg-white rounded-2xl p-5 flex space-x-4 border transition-all duration-300" style={{ borderColor: 'rgba(122,28,28,0.06)' }}>
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                      <img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=200&q=80" alt="Cambodian Vegetable Curry" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-serif font-bold text-base" style={{ color: ROY.black }}>Cambodian Curry</h4>
                        <span className="text-xs font-bold px-2 py-0.5 rounded text-white whitespace-nowrap ml-2" style={{ backgroundColor: ROY.gold }}>Exquisite</span>
                      </div>
                      <p className="text-xs leading-relaxed text-gray-500 mb-2">Exotic mixed vegetables simmered in creamy coconut and Thai herbs.</p>
                      <p className="text-xs font-semibold" style={{ color: ROY.gold }}>Pan-Asian Main</p>
                    </div>
                  </motion.div>
                  
                  <motion.div whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(122,28,28,0.12)' }} className="bg-white rounded-2xl p-5 flex space-x-4 border transition-all duration-300" style={{ borderColor: 'rgba(122,28,28,0.06)' }}>
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                      <img src="https://images.unsplash.com/photo-1626776876729-bab4369a5a5a?auto=format&fit=crop&w=200&q=80" alt="Wok-Tossed Dim Sum" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-base mb-1" style={{ color: ROY.black }}>Wok-Tossed Dim Sum</h4>
                      <p className="text-xs leading-relaxed text-gray-500 mb-2">Delicate crystal dumplings tossed in spicy chili oil and garlic.</p>
                      <p className="text-xs font-semibold" style={{ color: ROY.gold }}>Asian Starters</p>
                    </div>
                  </motion.div>

                  <motion.div whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(122,28,28,0.12)' }} className="bg-white rounded-2xl p-5 flex space-x-4 border transition-all duration-300" style={{ borderColor: 'rgba(122,28,28,0.06)' }}>
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                      <img src="https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=200&q=80" alt="Drunken Noodles" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-base mb-1" style={{ color: ROY.black }}>Vegetable Drunken Noodles</h4>
                      <p className="text-xs leading-relaxed text-gray-500 mb-2">Flat rice noodles wok-fried with fresh basil, soy, and mixed greens.</p>
                      <p className="text-xs font-semibold" style={{ color: ROY.gold }}>Noodles & Rice</p>
                    </div>
                  </motion.div>
                </>
              )}
            </div>
            
            <div className="mt-8 text-center">
              <p className="text-xs font-medium italic" style={{ color: '#888' }}>
                * We serve over 100 varieties of delicacies ranging from Pan-Asian, Continental, to authentic Indian cuisine.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Reservation Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-8 sticky top-24" style={{ boxShadow: '0 8px 40px rgba(122,28,28,0.12)', border: '1px solid rgba(122,28,28,0.08)' }}>
            {/* Form Header */}
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] mb-1" style={{ color: ROY.gold }}>Book Your Table</p>
              <h3 className="font-serif text-2xl font-bold" style={{ color: ROY.maroon }}>Reservation</h3>
              <div className="gold-divider mt-3" />
            </div>

            <form onSubmit={handleBooking} className="space-y-5">
              {/* Guest Info (if not logged in) */}
              {!isAuthenticated && (
                <div className="space-y-3 p-4 rounded-xl" style={{ backgroundColor: ROY.cream, border: '1px solid rgba(122,28,28,0.1)' }}>
                  <p className="text-xs font-bold uppercase tracking-widest" style={{ color: ROY.gold }}>Guest Details</p>
                  <input type="text" placeholder="Your Name" required value={guestInfo.name}
                    onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })}
                    style={inputStyle} />
                  <input type="tel" placeholder="Mobile Number (10 digits)" required value={guestInfo.phone}
                    onChange={(e) => setGuestInfo({ ...guestInfo, phone: e.target.value })}
                    style={inputStyle} />
                </div>
              )}

              {/* Date */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest mb-2 flex items-center" style={{ color: ROY.maroon }}>
                  <Calendar size={13} className="mr-2" />Select Date
                </label>
                <input type="date" required 
                  min={(() => {
                    const now = new Date();
                    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                  })()} 
                  value={date}
                  onChange={(e) => setDate(e.target.value)} style={inputStyle} />
              </div>

              {/* Time */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest mb-2 flex items-center" style={{ color: ROY.maroon }}>
                  <Clock size={13} className="mr-2" />Select Time
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {timeSlots.map(slot => (
                    <button key={slot} type="button" onClick={() => setTimeSlot(slot)}
                      className="py-2 rounded-lg text-xs font-semibold transition-all"
                      style={{
                        backgroundColor: timeSlot === slot ? ROY.maroon : ROY.cream,
                        color: timeSlot === slot ? 'white' : ROY.maroon,
                        border: `1.5px solid ${timeSlot === slot ? ROY.maroon : 'rgba(122,28,28,0.2)'}`,
                      }}>
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Guests */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest mb-2 flex items-center" style={{ color: ROY.maroon }}>
                  <Users size={13} className="mr-2" />Number of Guests
                </label>
                <input type="number" required min="1" max={selectedSpace?.capacity || 20}
                  value={guests || ''} onChange={(e) => setGuests(parseInt(e.target.value) || 0)}
                  style={inputStyle} />
              </div>

              {/* Special Request */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color: ROY.maroon }}>
                  Special Request <span style={{ color: '#aaa', textTransform: 'none', letterSpacing: 0, fontSize: '10px' }}>(Optional)</span>
                </label>
                <textarea value={specialRequest} onChange={(e) => setSpecialRequest(e.target.value)}
                  placeholder="Any special instructions?"
                  style={{ ...inputStyle, minHeight: '90px', resize: 'vertical' }} />
              </div>

              {/* Error / Success */}
              <AnimatePresence>
                {error && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(220,38,38,0.05)', border: '1px solid rgba(220,38,38,0.2)' }}>
                    <div className="flex items-center text-sm font-semibold mb-2 text-red-700">
                      <AlertCircle size={16} className="mr-2" />{error}
                    </div>
                    {alternatives.length > 0 && (
                      <div className="space-y-2 mt-3">
                        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: ROY.gold }}>Alternative Slots:</p>
                        {alternatives.map((alt, i) => (
                          <button key={i} type="button"
                            onClick={() => { setTimeSlot(alt.timeSlot); setSelectedSpace({ id: alt.spaceId, name: alt.spaceName, type: alt.type, capacity: 0 }); setError(null); }}
                            className="w-full text-left p-3 rounded-xl text-sm flex justify-between items-center transition-all bg-white hover:shadow-sm"
                            style={{ border: `1px solid rgba(122,28,28,0.12)` }}>
                            <span className="font-medium" style={{ color: ROY.text }}>{alt.spaceName}</span>
                            <span className="font-bold" style={{ color: ROY.gold }}>{alt.timeSlot}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {isSuccess && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="p-6 rounded-2xl text-left" style={{ backgroundColor: '#F0FFF4', border: '1px solid rgba(34,197,94,0.2)' }}>
                    <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#22c55e' }}>
                      <CheckCircle2 size={28} className="text-white" />
                    </div>
                    <h4 className="font-serif text-xl font-bold text-center mb-5" style={{ color: '#15803d' }}>Booking Confirmed!</h4>
                    <div className="space-y-3 bg-white p-4 rounded-xl" style={{ border: '1px solid rgba(34,197,94,0.12)' }}>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#999' }}>Restaurant</p>
                        <p className="font-semibold text-sm mt-0.5" style={{ color: ROY.black }}>{restaurant.name}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#999' }}>Date & Time</p>
                          <p className="font-semibold text-sm mt-0.5" style={{ color: ROY.black }}>{isSuccess.date} @ {isSuccess.timeSlot}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#999' }}>Guests</p>
                          <p className="font-semibold text-sm mt-0.5" style={{ color: ROY.black }}>{isSuccess.guests} People</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#999' }}>Dining Space</p>
                        <p className="font-semibold text-sm mt-0.5" style={{ color: ROY.black }}>{selectedSpace?.name} ({isSuccess.spaceType})</p>
                      </div>
                      <div className="pt-3 border-t" style={{ borderColor: 'rgba(34,197,94,0.12)' }}>
                        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#999' }}>Booking ID</p>
                        <p className="font-serif text-lg font-bold mt-0.5" style={{ color: ROY.maroon }}>{isSuccess.id}</p>
                      </div>
                    </div>
                    {/* WhatsApp status */}
                    <div className="mt-4 p-3 rounded-xl text-center text-xs font-medium" style={{ backgroundColor: 'rgba(201,166,107,0.1)', border: '1px solid rgba(201,166,107,0.2)' }}>
                      {whatsappStatus === 'sending' && <span style={{ color: ROY.gold }} className="animate-pulse">⏳ Sending WhatsApp confirmation...</span>}
                      {whatsappStatus === 'sent' && <span style={{ color: '#16a34a' }}>✅ WhatsApp confirmation sent to your number!</span>}
                      {whatsappStatus === 'failed' && <span style={{ color: '#dc2626' }}>⚠️ WhatsApp could not be sent. Please contact the restaurant.</span>}
                      {whatsappStatus === 'idle' && <span style={{ color: ROY.goldDark }}>A confirmation will be sent to your WhatsApp shortly.</span>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              {!isSuccess && (
                <button type="submit" className="w-full py-4 rounded-xl font-semibold text-base transition-all tracking-wide"
                  style={{ backgroundColor: ROY.maroon, color: 'white' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = ROY.maroonDark)}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = ROY.maroon)}>
                  Confirm Booking
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
