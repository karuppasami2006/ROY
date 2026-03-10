export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  CUSTOMER = 'CUSTOMER'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  restaurantId?: string; // For managers
  phone?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  city: string;
  type: string;
  image: string;
  managerId: string;
  partyHalls: DiningSpace[];
  tables: DiningSpace[];
}

export interface DiningSpace {
  id: string;
  name: string;
  capacity: number;
  type: 'Hall' | 'Hut';
}

export interface Reservation {
  id: string;
  restaurantId: string;
  spaceId: string;
  spaceType: 'Hall' | 'Hut';
  customerId: string;
  customerName: string;
  customerPhone: string;
  date: string;
  timeSlot: string;
  guests: number;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled' | 'Confirmed';
  createdAt: string;
  specialRequest?: string;
}

export interface City {
  id: string;
  name: string;
}
