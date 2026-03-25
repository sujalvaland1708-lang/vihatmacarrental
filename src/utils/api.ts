import axios from 'axios';
import { Car, Booking, User } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ===== CARS =====
export const getCars = async (): Promise<Car[]> => {
  try {
    const response = await axios.get(`${API_BASE}/api/cars`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching cars:', error);
    return [];
  }
};

export const addCar = async (car: Car) => {
  try {
    const response = await axios.post(`${API_BASE}/api/cars`, car);
    return response.data.data;
  } catch (error) {
    console.error('Error adding car:', error);
    throw error;
  }
};

// ===== BOOKINGS =====
export const getBookings = async (): Promise<Booking[]> => {
  try {
    const response = await axios.get(`${API_BASE}/api/bookings`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return [];
  }
};

export const addBooking = async (booking: Booking) => {
  try {
    const response = await axios.post(`${API_BASE}/api/bookings`, booking);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data?.message) {
      console.error('Booking API error:', error.response.data.message);
      throw new Error(error.response.data.message);
    }
    console.error('Error adding booking:', error);
    throw error;
  }
};

// ===== USERS =====
export const getUsers = async (): Promise<User[]> => {
  try {
    const response = await axios.get(`${API_BASE}/api/users`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
};

export const loginUser = async (email: string, pass: string): Promise<User | null> => {
  try {
    const response = await axios.post(`${API_BASE}/api/login`, { email, pass });
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data?.message) {
      console.error('Login error:', error.response.data.message);
    } else {
      console.error('Error logging in:', error);
    }
    return null;
  }
};

export const registerUser = async (user: User) => {
  try {
    const response = await axios.post(`${API_BASE}/api/users`, user);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data?.message) {
      console.error('Register error:', error.response.data.message);
      throw new Error(error.response.data.message);
    }
    console.error('Error registering user:', error);
    throw error;
  }
};
