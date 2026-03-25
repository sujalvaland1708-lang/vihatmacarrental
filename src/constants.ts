import { Car, Booking, User } from './types';

export const INITIAL_CARS: Car[] = [
  { id: 1, name: 'Toyota Camry', type: 'Sedan', seats: 5, fuel: 'Petrol', transmission: 'Auto', price: 1800, available: true, emoji: '🚗', color: '#1a1a2e', image: 'https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
  { id: 2, name: 'Hyundai Creta', type: 'SUV', seats: 5, fuel: 'Diesel', transmission: 'Manual', price: 2200, available: true, emoji: '🚙', color: '#2d4a22', image: 'https://images.unsplash.com/photo-1605559424843-9e4c3ff86981?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
  { id: 3, name: 'Mercedes C-Class', type: 'Luxury', seats: 4, fuel: 'Petrol', transmission: 'Auto', price: 5500, available: true, emoji: '🏎️', color: '#1a1a2e', image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
  { id: 4, name: 'Tata Nexon EV', type: 'Electric', seats: 5, fuel: 'Electric', transmission: 'Auto', price: 2000, available: true, emoji: '⚡', color: '#1a3a5e', image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
  { id: 5, name: 'Maruti Swift', type: 'Hatchback', seats: 5, fuel: 'Petrol', transmission: 'Manual', price: 1200, available: false, emoji: '🚘', color: '#5e1a1a', image: 'https://images.unsplash.com/photo-1609708536965-3eb6b9b28adf?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
  { id: 6, name: 'BMW 3 Series', type: 'Luxury', seats: 4, fuel: 'Petrol', transmission: 'Auto', price: 6500, available: true, emoji: '🏎️', color: '#0a2a4e', image: 'https://images.unsplash.com/photo-1549399542-7e3f8b83ad38?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
  { id: 7, name: 'Mahindra XUV700', type: 'SUV', seats: 7, fuel: 'Diesel', transmission: 'Auto', price: 2800, available: true, emoji: '🚙', color: '#1a1a2e', image: 'https://images.unsplash.com/photo-1605559424843-9e4c3ff86981?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
  { id: 8, name: 'Honda City', type: 'Sedan', seats: 5, fuel: 'Petrol', transmission: 'Auto', price: 1600, available: true, emoji: '🚗', color: '#1a1a2e', image: 'https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
];

export const INITIAL_BOOKINGS: Booking[] = [
  { id: 'BK001', car: 'Toyota Camry', customer: 'Ravi Mehta', pickup: '2024-12-01', returnDate: '2024-12-05', days: 4, total: 7500, status: 'Active', location: 'Gandhinagar, Gujarat' },
  { id: 'BK002', car: 'BMW 3 Series', customer: 'Priya Shah', pickup: '2024-11-20', returnDate: '2024-11-22', days: 2, total: 13300, status: 'Completed', location: 'Gandhinagar, Gujarat' },
  { id: 'BK003', car: 'Hyundai Creta', customer: 'Arjun Patel', pickup: '2024-12-10', returnDate: '2024-12-15', days: 5, total: 11300, status: 'Confirmed', location: 'Gandhinagar, Gujarat' },
];

export const INITIAL_USERS: User[] = [
  { name: 'Admin User', email: 'admin@drivenow.com', pass: 'admin123', role: 'admin', joined: '2023-01-01' },
  { name: 'Ravi Mehta', email: 'ravi@email.com', pass: 'pass123', role: 'user', joined: '2024-03-15' },
  { name: 'Priya Shah', email: 'priya@email.com', pass: 'pass123', role: 'user', joined: '2024-06-20' },
];
