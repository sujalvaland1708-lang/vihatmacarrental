export type CarType = 'Sedan' | 'SUV' | 'Hatchback' | 'Luxury' | 'Electric';

export interface Car {
  id: number;
  name: string;
  type: CarType;
  seats: number;
  fuel: string;
  transmission: 'Auto' | 'Manual';
  price: number;
  available: boolean;
  emoji: string;
  color: string;
  image: string;
  latitude?: number;
  longitude?: number;
}

export type BookingStatus = 'Active' | 'Confirmed' | 'Completed';

export interface Booking {
  id: string;
  car: string;
  customer: string;
  pickup: string;
  returnDate: string;
  days: number;
  total: number;
  status: BookingStatus;
  location: string;
}

export type UserRole = 'admin' | 'user';

export interface User {
  name: string;
  email: string;
  pass: string;
  role: UserRole;
  joined: string;
}
