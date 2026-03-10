import { User, Restaurant, Reservation, City, UserRole } from '../types';

const STORAGE_KEYS = {
  USERS: 'dinereserve_users_v2',
  RESTAURANTS: 'dinereserve_restaurants_v2',
  RESERVATIONS: 'dinereserve_reservations_v2',
  CITIES: 'dinereserve_cities_v2',
  CURRENT_USER: 'dinereserve_current_user_v2'
};

export const initializeData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const initialUsers: User[] = [
      { id: '1', name: 'John Admin', email: 'admin@example.com', role: UserRole.ADMIN },
      { id: '2', name: 'Manager Thillai', email: 'manager1@example.com', role: UserRole.MANAGER, restaurantId: 'r1' },
      { id: '4', name: 'Manager Tennur', email: 'manager2@example.com', role: UserRole.MANAGER, restaurantId: 'r2' },
      { id: '5', name: 'Manager Kattur', email: 'manager3@example.com', role: UserRole.MANAGER, restaurantId: 'r3' },
      { id: '6', name: 'Manager Samayapuram', email: 'manager4@example.com', role: UserRole.MANAGER, restaurantId: 'r4' }
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialUsers));
  }

  if (!localStorage.getItem(STORAGE_KEYS.CITIES)) {
    const initialCities: City[] = [
      { id: 'c1', name: 'Trichy' },
      { id: 'c2', name: 'Thillai Nagar' },
      { id: 'c3', name: 'Tennur' },
      { id: 'c4', name: 'Kattur' },
      { id: 'c5', name: 'Samayapuram' }
    ];
    localStorage.setItem(STORAGE_KEYS.CITIES, JSON.stringify(initialCities));
  }

  if (!localStorage.getItem(STORAGE_KEYS.RESTAURANTS)) {
    const initialRestaurants: Restaurant[] = [
      {
        id: 'r1',
        name: 'Roy Fine Dine – Thillai Nagar',
        city: 'Trichy',
        type: 'Non-Veg (Multi-cuisine)',
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
        managerId: '2',
        partyHalls: [
          { id: 'h1', name: 'Grand Party Hall', capacity: 100, type: 'Hall' },
          { id: 'h2', name: 'Mini Party Hall', capacity: 40, type: 'Hall' }
        ],
        tables: [
          { id: 't1', name: 'Table A', capacity: 4, type: 'Hut' },
          { id: 't2', name: 'Table B', capacity: 4, type: 'Hut' },
          { id: 't3', name: 'Family Table 1', capacity: 8, type: 'Hut' }
        ]
      },
      {
        id: 'r2',
        name: 'Roy Fine Dine – Tennur',
        city: 'Trichy',
        type: 'Non-Veg (Multi-cuisine)',
        image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80',
        managerId: '4',
        partyHalls: [
          { id: 'h3', name: 'Celebration Hall', capacity: 80, type: 'Hall' }
        ],
        tables: [
          { id: 't4', name: 'Table 1', capacity: 4, type: 'Hut' },
          { id: 't5', name: 'Table 2', capacity: 2, type: 'Hut' }
        ]
      },
      {
        id: 'r3',
        name: 'Roy Fine Dine – Kattur',
        city: 'Trichy',
        type: 'Non-Veg (Multi-cuisine)',
        image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
        managerId: '5',
        partyHalls: [
          { id: 'h4', name: 'Kattur Hall', capacity: 60, type: 'Hall' }
        ],
        tables: [
          { id: 't6', name: 'Table 1', capacity: 4, type: 'Hut' }
        ]
      },
      {
        id: 'r4',
        name: 'vegie 100 - samayapuram',
        city: 'Trichy',
        type: 'veg (multi - cuisine)',
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
        managerId: '6',
        partyHalls: [
          { id: 'h5', name: 'Pure Veg Hall', capacity: 120, type: 'Hall' }
        ],
        tables: [
          { id: 't7', name: 'Table 1', capacity: 4, type: 'Hut' },
          { id: 't8', name: 'Table 2', capacity: 6, type: 'Hut' }
        ]
      }
    ];
    localStorage.setItem(STORAGE_KEYS.RESTAURANTS, JSON.stringify(initialRestaurants));
  }

  if (!localStorage.getItem(STORAGE_KEYS.RESERVATIONS)) {
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify([]));
  }
};

export const getData = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

export const saveData = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
};

export const setCurrentUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

export { STORAGE_KEYS };
