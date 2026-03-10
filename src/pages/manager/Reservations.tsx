import { useState } from 'react';
import { Check, X, MessageSquare } from 'lucide-react';
import { getReservations, updateReservationStatus } from '../../services/reservation';
import { useAuth } from '../../hooks/useAuth';
import { Reservation } from '../../types';
import { sendWhatsAppNotification, generateReservationMessage } from '../../utils/notifications';
import { getRestaurants } from '../../services/reservation';

export const ReservationManagement = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>(
    getReservations().filter(r => r.restaurantId === user?.restaurantId)
  );
  const restaurant = getRestaurants().find(r => r.id === user?.restaurantId);

  const handleStatusChange = (id: string, status: Reservation['status']) => {
    updateReservationStatus(id, status);
    setReservations(getReservations().filter(r => r.restaurantId === user?.restaurantId));
    
    if (status === 'Approved') {
      const res = reservations.find(r => r.id === id);
      if (res && restaurant) {
        const message = generateReservationMessage(res, restaurant.name);
        sendWhatsAppNotification(res.customerPhone, message);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] mb-1" style={{ color: '#C9A66B' }}>Restaurant</p>
        <h2 className="font-serif text-3xl font-bold" style={{ color: '#111111' }}>Manage Reservations</h2>
        <div className="gold-divider w-16 mt-3" />
      </div>

      <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: '0 2px 16px rgba(122,28,28,0.07)', border: '1px solid rgba(122,28,28,0.06)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr style={{ backgroundColor: 'rgba(247,244,239,1)' }}>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider" style={{ color: '#7A1C1C' }}>Customer</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider" style={{ color: '#7A1C1C' }}>Space</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider" style={{ color: '#7A1C1C' }}>Date & Time</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider" style={{ color: '#7A1C1C' }}>Guests</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider" style={{ color: '#7A1C1C' }}>Status</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-right" style={{ color: '#7A1C1C' }}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reservations.length > 0 ? reservations.map((res) => (
                <tr key={res.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-900">{res.customerName}</p>
                    <p className="text-xs text-slate-500">{res.customerPhone}</p>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {res.spaceType === 'Hall' ? 'Party Hall' : 'Table'} {res.spaceId}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {res.date} at {res.timeSlot}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {res.guests}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold`} style={{
                      backgroundColor: res.status === 'Approved' || res.status === 'Confirmed' ? 'rgba(34,197,94,0.1)' :
                        res.status === 'Pending' ? 'rgba(201,166,107,0.15)' :
                        res.status === 'Rejected' ? 'rgba(239,68,68,0.1)' : 'rgba(0,0,0,0.05)',
                      color: res.status === 'Approved' || res.status === 'Confirmed' ? '#16a34a' :
                        res.status === 'Pending' ? '#a88a52' :
                        res.status === 'Rejected' ? '#dc2626' : '#555'
                    }}>
                      {res.status}
                    </span>
                    {res.specialRequest && (
                      <p className="text-[10px] text-slate-400 mt-1 italic max-w-[150px] truncate" title={res.specialRequest}>
                        Req: {res.specialRequest}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end space-x-2">
                      {(res.status === 'Pending' || res.status === 'Confirmed') && (
                        <>
                          {res.status === 'Pending' && (
                            <button
                              onClick={() => handleStatusChange(res.id, 'Approved')}
                              className="px-3 py-1.5 flex items-center space-x-1.5 text-xs font-bold text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-transparent hover:border-emerald-200"
                              title="Approve"
                            >
                              <Check size={14} /> <span>Approve</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleStatusChange(res.id, 'Rejected')}
                            className="px-3 py-1.5 flex items-center space-x-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-200"
                            title="Reject"
                          >
                            <X size={14} /> <span>Reject</span>
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => {
                          const message = `Hello ${res.customerName}, this is a reminder for your reservation at ${restaurant?.name} on ${res.date} at ${res.timeSlot}. We look forward to seeing you!`;
                          sendWhatsAppNotification(res.customerPhone, message);
                          alert('WhatsApp reminder triggered. Ensure backend server is running.');
                        }}
                        className="px-3 py-1.5 flex items-center space-x-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-200"
                        title="Send WhatsApp Reminder"
                      >
                        <MessageSquare size={14} /> <span>WhatsApp</span>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No reservations found for your restaurant.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
