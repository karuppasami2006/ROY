import { STORAGE_KEYS, getData, saveData } from './storage';
import { Restaurant, Reservation } from '../types';

export const getRestaurants = () => getData<Restaurant>(STORAGE_KEYS.RESTAURANTS);

export const getReservations = () => getData<Reservation>(STORAGE_KEYS.RESERVATIONS);

export const addReservation = (reservation: Omit<Reservation, 'id' | 'createdAt' | 'status'>) => {
  const reservations = getReservations();
  
  // Availability check
  const isBooked = reservations.some(r => 
    r.restaurantId === reservation.restaurantId &&
    r.spaceId === reservation.spaceId &&
    r.date === reservation.date &&
    r.timeSlot === reservation.timeSlot &&
    r.status !== 'Rejected' &&
    r.status !== 'Cancelled'
  );

  if (isBooked) {
    throw new Error('Selected slot unavailable.');
  }

  // Past Time Validation
  const now = new Date();
  const localTodayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  
  if (reservation.date < localTodayStr) {
    throw new Error('Cannot book for a past date.');
  }

  if (reservation.date === localTodayStr) {
    const [hours, minutes] = reservation.timeSlot.split(':').map(Number);
    if (now.getHours() > hours || (now.getHours() === hours && now.getMinutes() >= minutes)) {
      throw new Error('Cannot book a time slot that has already passed today.');
    }
  }

  const newReservation: Reservation = {
    ...reservation,
    id: `BKG${1000 + reservations.length + 1}`,
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  };

  saveData(STORAGE_KEYS.RESERVATIONS, [...reservations, newReservation]);
  return newReservation;
};

export const updateReservationStatus = (id: string, status: Reservation['status']) => {
  const reservations = getReservations();
  const updated = reservations.map(r => r.id === id ? { ...r, status } : r);
  saveData(STORAGE_KEYS.RESERVATIONS, updated);
};

export const getAlternativeSlots = (restaurantId: string, date: string, timeSlot: string) => {
  const restaurant = getRestaurants().find(r => r.id === restaurantId);
  if (!restaurant) return [];

  const reservations = getReservations();
  const allSpaces = [...restaurant.partyHalls, ...restaurant.tables];
  
  const alternatives: { spaceName: string, timeSlot: string, spaceId: string, type: 'Hall' | 'Hut' }[] = [];
  
  // Simple logic: check other spaces at same time, or same space at other times
  const times = ['12:00', '13:00', '18:00', '19:00', '20:00', '21:00'];
  
  for (const space of allSpaces) {
    for (const time of times) {
      if (time === timeSlot) continue; // Skip requested time for now to find others
      
      // Check if time has already passed today
      const now = new Date();
      const localTodayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (date === localTodayStr) {
        const [hours, minutes] = time.split(':').map(Number);
        if (now.getHours() > hours || (now.getHours() === hours && now.getMinutes() >= minutes)) {
          continue; // Skip past times
        }
      } else if (date < localTodayStr) {
        continue; // Skip past dates entirely
      }

      const isBooked = reservations.some(r => 
        r.restaurantId === restaurantId &&
        r.spaceId === space.id &&
        r.date === date &&
        r.timeSlot === time &&
        r.status !== 'Rejected' &&
        r.status !== 'Cancelled'
      );

      if (!isBooked) {
        alternatives.push({
          spaceName: space.name,
          timeSlot: time,
          spaceId: space.id,
          type: space.type
        });
      }
      if (alternatives.length >= 3) return alternatives;
    }
  }

  return alternatives;
};
