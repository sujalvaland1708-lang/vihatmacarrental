import express from 'express';
import mongoose from 'mongoose';
import Razorpay from 'razorpay';
import cors from 'cors';
import dotenv from 'dotenv';
import { Car, Booking, User } from './models.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB Connection
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vihat-ma-car-rent';

mongoose.connect(mongoURI)
.then(() => {
  console.log('✅ MongoDB connected successfully');
  // Initialize default data if collections are empty
  initializeData();
})
.catch(err => {
  console.log('❌ MongoDB connection error:', err.message);
  console.log('Running in memory mode. Connect MongoDB for persistence.');
});

// Initialize default data
async function initializeData() {
  try {
    const carCount = await Car.countDocuments();
    if (carCount === 0) {
      console.log('📦 Initializing cars...');
      const initialCars = [
        { name: 'Toyota Camry', type: 'Sedan', seats: 5, fuel: 'Petrol', transmission: 'Auto', price: 1800, available: true, emoji: '🚗', color: '#1a1a2e', image: 'https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
        { name: 'Hyundai Creta', type: 'SUV', seats: 5, fuel: 'Diesel', transmission: 'Manual', price: 2200, available: true, emoji: '🚙', color: '#2d4a22', image: 'https://images.unsplash.com/photo-1605559424843-9e4c3ff86981?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
        { name: 'Mercedes C-Class', type: 'Luxury', seats: 4, fuel: 'Petrol', transmission: 'Auto', price: 5500, available: true, emoji: '🏎️', color: '#1a1a2e', image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
        { name: 'Tata Nexon EV', type: 'Electric', seats: 5, fuel: 'Electric', transmission: 'Auto', price: 2000, available: true, emoji: '⚡', color: '#1a3a5e', image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
        { name: 'Maruti Swift', type: 'Hatchback', seats: 5, fuel: 'Petrol', transmission: 'Manual', price: 1200, available: false, emoji: '🚘', color: '#5e1a1a', image: 'https://images.unsplash.com/photo-1609708536965-3eb6b9b28adf?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
        { name: 'BMW 3 Series', type: 'Luxury', seats: 4, fuel: 'Petrol', transmission: 'Auto', price: 6500, available: true, emoji: '🏎️', color: '#0a2a4e', image: 'https://images.unsplash.com/photo-1549399542-7e3f8b83ad38?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
        { name: 'Mahindra XUV700', type: 'SUV', seats: 7, fuel: 'Diesel', transmission: 'Auto', price: 2800, available: true, emoji: '🚙', color: '#1a1a2e', image: 'https://images.unsplash.com/photo-1605559424843-9e4c3ff86981?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 },
        { name: 'Honda City', type: 'Sedan', seats: 5, fuel: 'Petrol', transmission: 'Auto', price: 1600, available: true, emoji: '🚗', color: '#1a1a2e', image: 'https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=500&h=400&fit=crop', latitude: 23.1815, longitude: 79.9864 }
      ];
      await Car.insertMany(initialCars);
      console.log('✅ Cars initialized');
    }

    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('📦 Initializing users...');
      const initialUsers = [
        { name: 'Admin User', email: 'admin@drivenow.com', pass: 'admin123', role: 'admin', joined: '2023-01-01' },
        { name: 'Ravi Mehta', email: 'ravi@email.com', pass: 'pass123', role: 'user', joined: '2024-03-15' },
        { name: 'Priya Shah', email: 'priya@email.com', pass: 'pass123', role: 'user', joined: '2024-06-20' }
      ];
      await User.insertMany(initialUsers);
      console.log('✅ Users initialized:', initialUsers.map(u => u.email));
    } else {
      const users = await User.find({}, '-pass');
      console.log('✅ Users already exist:', users.map(u => u.email));
    }
  } catch (error) {
    console.log('Error initializing data:', error.message);
  }
}

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_1234567890',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_secret'
});

// ===== CAR ENDPOINTS =====
app.get('/api/cars', async (req, res) => {
  try {
    const cars = await Car.find();
    res.json({ success: true, data: cars });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/cars', async (req, res) => {
  try {
    const car = new Car(req.body);
    await car.save();
    res.json({ success: true, data: car });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ===== BOOKING ENDPOINTS =====
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find();
    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ===== USER ENDPOINTS =====
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find({}, '-pass'); // Exclude password
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    console.log('📝 Raw req.body:', JSON.stringify(req.body));
    console.log('📝 Content-Type:', req.get('content-type'));
    
    const { email, pass } = req.body;
    console.log('📝 Extracted:', { email, pass });
    
    if (!email || !pass) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }
    
    // Find user by email
    const user = await User.findOne({ email });
    console.log('🔍 User by email:', user?.email, 'hasPass:', !!user?.pass);
    
    if (user && user.pass === pass) {
      console.log('✅ Password matched!');
      res.json({ success: true, data: user });
    } else {
      console.log('❌ Password mismatch!');
      console.log('  Stored pass:', user?.pass);
      console.log('  Sent pass:', pass);
      
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (error) {
    console.log('❌ Login error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ===== PAYMENT ENDPOINTS =====
app.post('/api/create-order', async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt, customer } = req.body;
    const options = {
      amount: Math.round(amount * 100),
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      payment_capture: 1
    };
    const order = await razorpay.orders.create(options);
    res.json({ success: true, orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/verify-payment', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const crypto = await import('crypto');
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_secret')
      .update(body.toString())
      .digest('hex');
    const isValid = expectedSignature === razorpay_signature;
    
    if (isValid) {
      res.json({ success: true, message: 'Payment verified successfully', paymentId: razorpay_payment_id });
    } else {
      res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

