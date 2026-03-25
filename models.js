import mongoose from 'mongoose';

const carSchema = new mongoose.Schema({
  name: String,
  type: String,
  seats: Number,
  fuel: String,
  transmission: String,
  price: Number,
  available: Boolean,
  emoji: String,
  color: String,
  image: String,
  latitude: Number,
  longitude: Number,
  createdAt: { type: Date, default: Date.now }
});

export const Car = mongoose.model('Car', carSchema);

const bookingSchema = new mongoose.Schema({
  id: String,
  car: String,
  customer: String,
  pickup: String,
  returnDate: String,
  days: Number,
  total: Number,
  status: String,
  location: String,
  paymentId: String,
  createdAt: { type: Date, default: Date.now }
});

export const Booking = mongoose.model('Booking', bookingSchema);

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  pass: String,
  role: String,
  joined: String,
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.model('User', userSchema);
