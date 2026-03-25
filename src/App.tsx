import React, { useState, useEffect, useMemo } from 'react';
import { 
  Car as CarIcon, 
  Calendar, 
  MapPin, 
  Users, 
  Fuel, 
  Settings, 
  Search, 
  CheckCircle, 
  X, 
  LogOut, 
  LayoutDashboard, 
  CarFront, 
  ClipboardList, 
  Users2,
  ChevronRight,
  CreditCard,
  Smartphone,
  Building2,
  Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Car, Booking, User, CarType } from './types';
import { INITIAL_CARS, INITIAL_BOOKINGS, INITIAL_USERS } from './constants';
import { createPaymentOrder, initiateRazorpayPayment } from './utils/payment';
import { getCars, getBookings, getUsers, loginUser, registerUser, addBooking } from './utils/api';

// --- Components ---

const Navbar = ({ 
  activePage, 
  setActivePage,   
  currentUser, 
  onLogout, 
  onOpenAuth 
}: { 
  activePage: string; 
  setActivePage: (p: string) => void; 
  currentUser: User | null; 
  onLogout: () => void; 
  onOpenAuth: (tab: 'login' | 'register') => void;
}) => (
  <nav className="bg-primary px-4 md:px-8 flex items-center justify-between h-16 sticky top-0 z-50">
    <div className="flex items-center gap-8">
      <div className="font-syne text-2xl font-extrabold text-white tracking-tight cursor-pointer" onClick={() => setActivePage('home')}>
        Vihat<span className="text-accent">Ma</span>
      </div>
      <div className="hidden md:flex gap-6">
        {['home', 'cars', 'bookings'].map((p) => (
          <button
            key={p}
            onClick={() => setActivePage(p)}
            className={`text-sm font-medium capitalize transition-colors ${
              activePage === p ? 'text-white' : 'text-white/60 hover:text-white'
            }`}
          >
            {p}
          </button>
        ))}
        {currentUser?.role === 'admin' && (
          <button
            onClick={() => setActivePage('admin')}
            className={`text-sm font-medium transition-colors ${
              activePage === 'admin' ? 'text-white' : 'text-white/60 hover:text-white'
            }`}
          >
            Admin
          </button>
        )}
      </div>
    </div>
    <div className="flex items-center gap-3">
      {!currentUser ? (
        <>
          <button onClick={() => onOpenAuth('login')} className="hidden sm:block text-white/70 hover:text-white text-sm font-medium px-4 py-2 border border-white/20 rounded-lg transition-all hover:border-white">
            Login
          </button>
          <button onClick={() => onOpenAuth('register')} className="bg-accent hover:bg-accent/90 text-white text-sm font-medium px-5 py-2 rounded-lg transition-all">
            Register
          </button>
        </>
      ) : (
        <div className="flex items-center gap-4">
          <span className="hidden sm:block text-white/70 text-sm">Hi, {currentUser.name.split(' ')[0]}!</span>
          <button onClick={onLogout} className="text-white/70 hover:text-white text-sm font-medium px-4 py-2 border border-white/20 rounded-lg transition-all hover:border-white flex items-center gap-2">
            <LogOut size={16} />
            <span className="hidden xs:block">Logout</span>
          </button>
        </div>
      )}
    </div>
  </nav>
);

const CarCard = ({ car, onClick }: { car: Car; onClick: () => void; key?: React.Key }) => (
  <motion.div 
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -4 }}
    className="bg-white rounded-2xl overflow-hidden border border-border transition-shadow hover:shadow-xl cursor-pointer"
    onClick={onClick}
  >
    <div className="h-44 p-6 flex items-center justify-center relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${car.color} 0%, #2a2a4e 100%)` }}>
      <img 
        src={car.image} 
        alt={car.name}
        className="absolute w-full h-full object-cover opacity-75"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
      <span className="text-6xl select-none relative z-10">{car.emoji}</span>
      <div className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full text-white ${car.available ? 'bg-success' : 'bg-danger'}`}>
        {car.available ? 'Available' : 'Booked'}
      </div>
    </div>
    <div className="p-5">
      <h3 className="text-lg font-bold font-syne">{car.name}</h3>
      <div className="flex gap-4 my-3">
        <span className="text-[11px] text-muted flex items-center gap-1 font-medium"><Users size={12} /> {car.seats} Seats</span>
        <span className="text-[11px] text-muted flex items-center gap-1 font-medium"><Fuel size={12} /> {car.fuel}</span>
        <span className="text-[11px] text-muted flex items-center gap-1 font-medium"><Settings size={12} /> {car.transmission}</span>
      </div>
      <div className="flex items-center justify-between mt-4">
        <div className="font-syne">
          <strong className="text-xl text-accent">₹{car.price.toLocaleString()}</strong>
          <span className="text-[10px] text-muted ml-1">/day</span>
        </div>
        <button className={`text-xs font-bold px-4 py-2 rounded-lg transition-all ${car.available ? 'bg-accent text-white hover:bg-accent/90' : 'bg-border text-muted cursor-not-allowed'}`}>
          {car.available ? 'Book Now' : 'Unavailable'}
        </button>
      </div>
    </div>
  </motion.div>
);

const Toast = ({ message, show }: { message: string; show: boolean }) => (
  <AnimatePresence>
    {show && (
      <motion.div 
        initial={{ opacity: 0, y: 50, x: 20 }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed bottom-8 right-8 bg-primary text-white px-6 py-4 rounded-xl shadow-2xl z-[100] flex items-center gap-3 border border-white/10"
      >
        <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center text-[10px]">✓</div>
        <span className="text-sm font-medium">{message}</span>
      </motion.div>
    )}
  </AnimatePresence>
);

// --- Main App ---

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [cars, setCars] = useState<Car[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [bookingData, setBookingData] = useState({
    name: '',
    email: '',
    pickup: '',
    returnDate: '',
    location: 'Gandhinagar, Gujarat',
    paymentMethod: 'card'
  });
  const [bookingPrice, setBookingPrice] = useState<{ days: number; total: number } | null>(null);
  
  const [toast, setToast] = useState({ show: false, message: '' });
  const [carFilter, setCarFilter] = useState<string>('All');
  const [adminTab, setAdminTab] = useState('dashboard');

  // Fetch data from API on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [carsData, bookingsData, usersData] = await Promise.all([
          getCars(),
          getBookings(),
          getUsers()
        ]);
        
        if (carsData.length > 0) setCars(carsData);
        else setCars(INITIAL_CARS); // Fallback to initial if API returns empty
        
        if (bookingsData.length > 0) setBookings(bookingsData);
        else setBookings(INITIAL_BOOKINGS);
        
        if (usersData.length > 0) setUsers(usersData);
        else setUsers(INITIAL_USERS);
      } catch (error) {
        console.error('Error fetching data:', error);
        // Fallback to hardcoded data if API fails
        setCars(INITIAL_CARS);
        setBookings(INITIAL_BOOKINGS);
        setUsers(INITIAL_USERS);
      }
    };

    fetchData();
  }, []);

  const showToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 3000);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActivePage('home');
    showToast('Logged out successfully.');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    const pass = (form.elements.namedItem('password') as HTMLInputElement).value;
    
    try {
      const user = await loginUser(email, pass);
      if (user) {
        setCurrentUser(user);
        setShowAuthModal(false);
        showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
        form.reset();
      } else {
        showToast('Invalid credentials. Try admin@drivenow.com / admin123');
      }
    } catch (error) {
      showToast('Login failed. Try again later.');
      console.error('Login error:', error);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fname = (form.elements.namedItem('fname') as HTMLInputElement).value;
    const lname = (form.elements.namedItem('lname') as HTMLInputElement).value;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    const pass = (form.elements.namedItem('password') as HTMLInputElement).value;
    
    try {
      // Check if email already exists
      if (users.find(u => u.email === email)) {
        showToast('Email already registered.');
        return;
      }

      const newUser: User = {
        name: `${fname} ${lname}`,
        email,
        pass,
        role: 'user',
        joined: new Date().toISOString().split('T')[0]
      };
      
      await registerUser(newUser);
      setUsers([...users, newUser]);
      setCurrentUser(newUser);
      setShowAuthModal(false);
      showToast(`Account created! Welcome, ${fname}.`);
      form.reset();
    } catch (error) {
      showToast('Registration failed. Email may already exist.');
      console.error('Register error:', error);
    }
  };

  const openBooking = (car: Car) => {
    if (!currentUser) {
      setAuthTab('login');
      setShowAuthModal(true);
      return;
    }
    if (!car.available) {
      showToast('Sorry, this car is currently unavailable.');
      return;
    }
    setSelectedCar(car);
    setBookingData({
      ...bookingData,
      name: currentUser.name,
      email: currentUser.email,
      pickup: '',
      returnDate: ''
    });
    setBookingPrice(null);
    setShowBookingModal(true);
  };

  const calculatePrice = () => {
    if (!bookingData.pickup || !bookingData.returnDate) {
      showToast('Please select pickup and return dates.');
      return;
    }
    const start = new Date(bookingData.pickup);
    const end = new Date(bookingData.returnDate);
    const diffTime = end.getTime() - start.getTime();
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (days <= 0) {
      showToast('Return date must be after pickup date.');
      return;
    }

    const total = (selectedCar?.price || 0) * days + 300; // 300 for insurance
    setBookingPrice({ days, total });
  };

  const confirmBooking = async () => {
    if (!bookingPrice || !selectedCar || !currentUser) {
      showToast('Missing booking data');
      return;
    }
    
    // Validate required fields
    if (!bookingData.name || !bookingData.email || !bookingData.pickup || !bookingData.returnDate) {
      showToast('Please fill in all required fields');
      return;
    }
    
    try {
      console.log('🎫 Starting booking process...');
      
      // Create payment order
      const orderResponse = await createPaymentOrder(
        bookingPrice.total,
        `booking_${Date.now()}`
      );

      if (!orderResponse?.success) {
        console.error('❌ Payment order failed:', orderResponse);
        showToast('Error creating payment order. Please try again.');
        return;
      }

      console.log('✅ Payment order created:', orderResponse.orderId);

      // Initiate Razorpay payment
      await initiateRazorpayPayment(
        orderResponse.orderId,
        bookingPrice.total,
        bookingData.name,
        bookingData.email,
        currentUser.email,
        async (response: any) => {
          console.log('💳 Payment successful:', response);
          
          // Payment successful
          const newBooking: Booking = {
            id: `BK${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
            car: selectedCar.name,
            customer: bookingData.name,
            pickup: bookingData.pickup,
            returnDate: bookingData.returnDate,
            days: bookingPrice.days,
            total: bookingPrice.total,
            status: 'Confirmed',
            location: bookingData.location
          };

          console.log('📦 Booking data:', newBooking);

          // Save booking to database
          try {
            console.log('💾 Saving booking to database...');
            await addBooking(newBooking);
            console.log('✅ Booking saved successfully');
            
            setBookings([newBooking, ...bookings]);
            setCars(cars.map(c => c.id === selectedCar.id ? { ...c, available: false } : c));
            setShowBookingModal(false);
            showToast(`Booking confirmed! ID: ${newBooking.id}. Payment completed.`);
          } catch (apiError: any) {
            // Fallback to local state if API fails
            const errorMsg = apiError?.message || apiError?.response?.data?.message || 'Failed to save booking';
            console.error('❌ Booking save error:', errorMsg, apiError);
            showToast(`Booking error: ${errorMsg}`);
            
            // Still save locally
            setBookings([newBooking, ...bookings]);
            setCars(cars.map(c => c.id === selectedCar.id ? { ...c, available: false } : c));
            setShowBookingModal(false);
          }
        },
        (error: any) => {
          // Payment failed
          console.error('❌ Payment failed:', error);
          showToast(`Payment failed: ${error}`);
        }
      );
    } catch (error: any) {
      const errorMsg = error?.message || error?.response?.data?.message || String(error) || 'Unknown error';
      console.error('❌ Booking process error:', errorMsg, error);
      showToast(`Booking error: ${errorMsg}`);
    }
  };

  const filteredCars = useMemo(() => {
    if (carFilter === 'All') return cars;
    return cars.filter(c => c.type === carFilter);
  }, [cars, carFilter]);

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return bookings;
    return bookings.filter(b => b.customer === currentUser.name);
  }, [bookings, currentUser]);

  // --- Page Renderers ---

  const renderHome = () => (
    <div className="animate-in fade-in duration-500">
      <section className="bg-primary pt-20 pb-12 px-6 md:px-8 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[100px]" />
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative z-10"
          >
            <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-[1.1]">
              Rent Your <em className="text-accent not-italic">Dream Car</em> Today
            </h1>
            <p className="text-white/60 mt-6 text-lg max-w-lg leading-relaxed">
              Premium vehicles at unbeatable prices. Fast booking, flexible pickup, and 24/7 support across the city.
            </p>
            <div className="flex flex-wrap gap-4 mt-10">
              <button onClick={() => setActivePage('cars')} className="bg-accent hover:bg-accent/90 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-accent/20">
                Browse Cars
              </button>
              <button onClick={() => setShowAuthModal(true)} className="border border-white/20 hover:border-white text-white px-8 py-4 rounded-xl font-bold transition-all">
                Get Started
              </button>
            </div>
            <div className="flex gap-10 mt-12">
              <div>
                <div className="text-3xl font-bold text-white font-syne">120+</div>
                <div className="text-[11px] text-white/40 uppercase tracking-widest mt-1">Cars Available</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white font-syne">4.9★</div>
                <div className="text-[11px] text-white/40 uppercase tracking-widest mt-1">Avg Rating</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white font-syne">8K+</div>
                <div className="text-[11px] text-white/40 uppercase tracking-widest mt-1">Happy Renters</div>
              </div>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ delay: 0.2 }}
            className="hidden md:flex justify-center"
          >
            <div className="relative w-full max-w-md aspect-square bg-white/5 rounded-full flex items-center justify-center">
              <span className="text-[180px] drop-shadow-2xl animate-bounce-slow">🏎️</span>
              <div className="absolute bottom-10 w-full h-10 bg-black/20 blur-xl rounded-full" />
            </div>
          </motion.div>
        </div>
      </section>

      <div className="px-6 md:px-8 -mt-10 relative z-20">
        <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-2xl p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 items-end border border-border">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted uppercase tracking-wider flex items-center gap-2"><MapPin size={12} /> Pickup Location</label>
            <input type="text" placeholder="City or airport" className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted uppercase tracking-wider flex items-center gap-2"><Calendar size={12} /> Pickup Date</label>
            <input type="date" className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted uppercase tracking-wider flex items-center gap-2"><Calendar size={12} /> Return Date</label>
            <input type="date" className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted uppercase tracking-wider flex items-center gap-2"><CarFront size={12} /> Car Type</label>
            <select className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors appearance-none">
              <option>All Types</option>
              <option>Sedan</option>
              <option>SUV</option>
              <option>Luxury</option>
            </select>
          </div>
          <button onClick={() => setActivePage('cars')} className="bg-primary text-white font-bold py-3.5 rounded-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
            <Search size={18} /> Search
          </button>
        </div>
      </div>

      <section className="max-w-6xl mx-auto px-6 md:px-8 py-20">
        <div className="flex items-baseline justify-between mb-10">
          <h2 className="text-3xl font-bold font-syne">Featured Vehicles</h2>
          <button onClick={() => setActivePage('cars')} className="text-accent text-sm font-bold hover:underline flex items-center gap-1">
            View all <ChevronRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cars.filter(c => c.available).slice(0, 4).map(car => (
            <CarCard key={car.id} car={car} onClick={() => openBooking(car)} />
          ))}
        </div>
      </section>

      <section className="bg-white py-24 border-y border-border">
        <div className="max-w-6xl mx-auto px-6 md:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold font-syne">Why DriveNow?</h2>
            <p className="text-muted mt-3">Experience the best car rental service in the city.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
            {[
              { icon: <CarFront className="text-accent" />, title: 'Huge Fleet', desc: '120+ vehicles across all categories, from economy to luxury.' },
              { icon: <Smartphone className="text-accent2" />, title: 'Instant Booking', desc: 'Book in under 2 minutes. Confirmation sent instantly.' },
              { icon: <CheckCircle className="text-success" />, title: 'Fully Insured', desc: 'All vehicles come with comprehensive insurance coverage.' },
              { icon: <CreditCard className="text-primary" />, title: 'Easy Payments', desc: 'Pay online securely with card, UPI, or net banking.' }
            ].map((item, i) => (
              <div key={i} className="text-center space-y-4">
                <div className="w-16 h-16 bg-bg rounded-2xl flex items-center justify-center mx-auto text-2xl">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold font-syne">{item.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );

  const renderCars = () => (
    <div className="max-w-6xl mx-auto px-6 md:px-8 py-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold font-syne">All Vehicles</h1>
        <p className="text-muted mt-2">Browse our full fleet and find your perfect ride.</p>
      </div>
      
      <div className="flex flex-wrap gap-3 mb-10">
        {['All', 'Sedan', 'SUV', 'Hatchback', 'Luxury', 'Electric'].map(f => (
          <button
            key={f}
            onClick={() => setCarFilter(f)}
            className={`px-6 py-2.5 rounded-full text-sm font-bold border transition-all ${
              carFilter === f 
                ? 'bg-primary border-primary text-white' 
                : 'bg-white border-border text-muted hover:border-primary/30'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredCars.map(car => (
          <CarCard key={car.id} car={car} onClick={() => openBooking(car)} />
        ))}
      </div>
    </div>
  );

  const renderBookings = () => (
    <div className="max-w-4xl mx-auto px-6 md:px-8 py-12 animate-in fade-in duration-500">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold font-syne">My Bookings</h1>
        <p className="text-muted mt-2">Track all your current and past reservations.</p>
      </div>

      {!currentUser ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-border border-dashed">
          <ClipboardList size={48} className="mx-auto text-muted/30 mb-4" />
          <p className="text-muted font-medium">Please login to view your bookings.</p>
          <button onClick={() => { setAuthTab('login'); setShowAuthModal(true); }} className="mt-6 bg-primary text-white px-8 py-3 rounded-xl font-bold">
            Login Now
          </button>
        </div>
      ) : myBookings.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-border border-dashed">
          <CarFront size={48} className="mx-auto text-muted/30 mb-4" />
          <p className="text-muted font-medium">No bookings yet.</p>
          <button onClick={() => setActivePage('cars')} className="mt-6 text-accent font-bold hover:underline">
            Browse cars →
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {myBookings.map(b => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              key={b.id} 
              className="bg-white border border-border rounded-2xl p-4 md:p-6 flex flex-col justify-between gap-4 md:gap-6 hover:shadow-lg transition-shadow"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-bold font-syne">{b.car}</h3>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                    b.status === 'Active' ? 'bg-success/10 text-success' : 
                    b.status === 'Confirmed' ? 'bg-accent2/10 text-accent2' : 'bg-muted/10 text-muted'
                  }`}>
                    {b.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted font-medium">
                  <span className="flex items-center gap-1.5"><Calendar size={14} /> {b.pickup} → {b.returnDate}</span>
                  <span className="flex items-center gap-1.5"><MapPin size={14} /> {b.location}</span>
                  <span className="flex items-center gap-1.5">⏱ {b.days} days</span>
                </div>
              </div>
              <div className="sm:text-right">
                <div className="text-2xl font-bold text-accent font-syne">₹{b.total.toLocaleString()}</div>
                <div className="text-[10px] text-muted font-bold uppercase tracking-widest mt-1">Booking {b.id}</div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  const renderAdmin = () => (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-64px)] animate-in fade-in duration-500">
      <aside className="w-full md:w-64 bg-primary p-8 md:sticky md:top-16 md:h-[calc(100vh-64px)]">
        <div className="mb-8">
          <div className="text-[10px] font-bold text-white/30 uppercase tracking-[2px] mb-4">Main Menu</div>
          <nav className="space-y-1">
            {[
              { id: 'dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
              { id: 'fleet', icon: <CarFront size={18} />, label: 'Fleet' },
              { id: 'reservations', icon: <ClipboardList size={18} />, label: 'Reservations' },
              { id: 'users', icon: <Users2 size={18} />, label: 'Users' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setAdminTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  adminTab === item.id ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="pt-8 border-t border-white/10">
          <button onClick={() => setActivePage('home')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-white/50 hover:text-white transition-all">
            <ChevronRight size={18} className="rotate-180" /> Back to Site
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-10 bg-bg overflow-y-auto">
        {adminTab === 'dashboard' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold font-syne">Dashboard</h1>
              <p className="text-muted text-sm mt-1">Overview of DriveNow operations</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Bookings', value: bookings.length, change: '↑ 12% this month', color: 'text-primary' },
                { label: 'Active Rentals', value: bookings.filter(b => b.status === 'Active').length, change: '↑ 5% this week', color: 'text-success' },
                { label: 'Total Revenue', value: `₹${bookings.reduce((s, b) => s + b.total, 0).toLocaleString()}`, change: '↑ 18% this month', color: 'text-accent' },
                { label: 'Fleet Available', value: `${cars.filter(c => c.available).length}/${cars.length}`, change: '↑ 2 added', color: 'text-accent2' }
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-border">
                  <div className="text-[10px] font-bold text-muted uppercase tracking-wider">{stat.label}</div>
                  <div className={`text-3xl font-bold font-syne mt-2 ${stat.color}`}>{stat.value}</div>
                  <div className="text-[10px] text-success font-bold mt-2">{stat.change}</div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="p-6 border-b border-border flex items-center justify-between">
                <h3 className="font-bold font-syne">Recent Bookings</h3>
                <button className="text-xs font-bold text-accent hover:underline">View All</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-bg">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">ID</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Car</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {bookings.slice(0, 5).map(b => (
                      <tr key={b.id} className="hover:bg-bg/50 transition-colors">
                        <td className="px-6 py-4 text-xs font-mono font-bold">{b.id}</td>
                        <td className="px-6 py-4 text-sm font-medium">{b.car}</td>
                        <td className="px-6 py-4 text-sm text-muted">{b.customer}</td>
                        <td className="px-6 py-4 text-sm font-bold">₹{b.total.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                            b.status === 'Active' ? 'bg-success/10 text-success' : 'bg-accent2/10 text-accent2'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {adminTab === 'fleet' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold font-syne">Fleet Management</h1>
                <p className="text-muted text-sm mt-1">Manage all vehicles in the system</p>
              </div>
              <button className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2">
                <CarFront size={18} /> Add Car
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-bg">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Car</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Rate/Day</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {cars.map(c => (
                      <tr key={c.id} className="hover:bg-bg/50 transition-colors">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <span className="text-2xl">{c.emoji}</span>
                          <span className="text-sm font-bold">{c.name}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-muted">{c.type}</td>
                        <td className="px-6 py-4 text-sm font-bold">₹{c.price.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                            c.available ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                          }`}>
                            {c.available ? 'Available' : 'Booked'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => setCars(cars.map(car => car.id === c.id ? { ...car, available: !car.available } : car))}
                            className="text-[10px] font-bold text-primary border border-border px-3 py-1.5 rounded-lg hover:border-primary transition-all"
                          >
                            {c.available ? 'Mark Booked' : 'Mark Free'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {adminTab === 'reservations' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold font-syne">Reservations</h1>
              <p className="text-muted text-sm mt-1">{bookings.length} total bookings</p>
            </div>
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-bg">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">ID</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Car</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Dates</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Total</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {bookings.map(b => (
                      <tr key={b.id} className="hover:bg-bg/50 transition-colors">
                        <td className="px-6 py-4 text-xs font-mono font-bold">{b.id}</td>
                        <td className="px-6 py-4 text-sm font-medium">{b.car}</td>
                        <td className="px-6 py-4 text-sm text-muted">{b.customer}</td>
                        <td className="px-6 py-4 text-xs text-muted">{b.pickup} → {b.returnDate}</td>
                        <td className="px-6 py-4 text-sm font-bold">₹{b.total.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                            b.status === 'Active' ? 'bg-success/10 text-success' : 'bg-accent2/10 text-accent2'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {adminTab === 'users' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold font-syne">User Management</h1>
              <p className="text-muted text-sm mt-1">{users.length} registered users</p>
            </div>
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-bg">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Name</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Email</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Role</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users.map((u, i) => (
                      <tr key={i} className="hover:bg-bg/50 transition-colors">
                        <td className="px-6 py-4 text-sm font-bold">{u.name}</td>
                        <td className="px-6 py-4 text-sm text-muted">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                            u.role === 'admin' ? 'bg-accent2/10 text-accent2' : 'bg-success/10 text-success'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-muted">{u.joined}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenAuth={(tab) => { setAuthTab(tab); setShowAuthModal(true); }}
      />

      <main className="flex-1">
        {activePage === 'home' && renderHome()}
        {activePage === 'cars' && renderCars()}
        {activePage === 'bookings' && renderBookings()}
        {activePage === 'admin' && renderAdmin()}
      </main>

      <footer className="bg-primary text-white/40 py-12 px-6 md:px-8 border-t border-white/5">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <div className="font-syne text-xl font-extrabold text-white tracking-tight">
              Vihat<span className="text-accent">Ma</span>
            </div>
            <p className="text-sm leading-relaxed">Premium car rental service for your every need. Experience comfort and luxury on the road.</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => setActivePage('home')} className="hover:text-white transition-colors">Home</button></li>
              <li><button onClick={() => setActivePage('cars')} className="hover:text-white transition-colors">Fleet</button></li>
              <li><button onClick={() => setActivePage('bookings')} className="hover:text-white transition-colors">My Bookings</button></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2"><MapPin size={14} /> Gandhinagar, Gujarat</li>
              <li className="flex items-center gap-2"><Smartphone size={14} /> +91 8200857652</li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-white/5 text-center text-xs">
          © 2024 Vihat Ma Car Rent. All rights reserved.
        </div>
      </footer>

      {/* Auth Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthModal(false)}
              className="absolute inset-0 bg-primary/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl relative z-10 border border-border"
            >
              <button onClick={() => setShowAuthModal(false)} className="absolute top-6 right-6 text-muted hover:text-primary transition-colors">
                <X size={20} />
              </button>
              
              <div className="flex p-1 bg-bg rounded-xl mb-8">
                <button 
                  onClick={() => setAuthTab('login')}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${authTab === 'login' ? 'bg-white shadow-sm text-primary' : 'text-muted hover:text-primary'}`}
                >
                  Login
                </button>
                <button 
                  onClick={() => setAuthTab('register')}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${authTab === 'register' ? 'bg-white shadow-sm text-primary' : 'text-muted hover:text-primary'}`}
                >
                  Register
                </button>
              </div>

              {authTab === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Email Address</label>
                    <input name="email" type="email" required placeholder="you@email.com" className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Password</label>
                    <input name="password" type="password" required placeholder="••••••••" className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" />
                  </div>
                  <button type="submit" className="w-full bg-primary text-white font-bold py-4 rounded-xl hover:bg-primary/90 transition-all mt-4">
                    Login →
                  </button>
                  <p className="text-center text-[10px] text-muted font-medium">Demo: admin@drivenow.com / admin123</p>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted uppercase tracking-wider">First Name</label>
                      <input name="fname" type="text" required placeholder="John" className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Last Name</label>
                      <input name="lname" type="text" required placeholder="Doe" className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Email Address</label>
                    <input name="email" type="email" required placeholder="you@email.com" className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Password</label>
                    <input name="password" type="password" required placeholder="Min 8 characters" className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" />
                  </div>
                  <button type="submit" className="w-full bg-accent text-white font-bold py-4 rounded-xl hover:bg-accent/90 transition-all mt-4 shadow-lg shadow-accent/20">
                    Create Account →
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Booking Modal */}
      <AnimatePresence>
        {showBookingModal && selectedCar && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBookingModal(false)}
              className="absolute inset-0 bg-primary/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-3xl p-8 shadow-2xl relative z-10 border border-border max-h-[90vh] overflow-y-auto"
            >
              <button onClick={() => setShowBookingModal(false)} className="absolute top-6 right-6 text-muted hover:text-primary transition-colors">
                <X size={20} />
              </button>
              
              <h2 className="text-2xl font-bold font-syne mb-8">Reserve Vehicle</h2>
              
              <div className="flex items-center gap-6 p-6 bg-bg rounded-2xl mb-8 border border-border">
                <div className="w-24 h-16 bg-primary rounded-xl flex items-center justify-center text-3xl shrink-0">
                  {selectedCar.emoji}
                </div>
                <div>
                  <h3 className="text-lg font-bold font-syne">{selectedCar.name}</h3>
                  <p className="text-xs text-muted font-medium">{selectedCar.type} · {selectedCar.fuel}</p>
                  <p className="text-accent font-bold mt-1">₹{selectedCar.price.toLocaleString()}/day</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Full Name</label>
                  <input 
                    type="text" 
                    value={bookingData.name}
                    onChange={(e: { target: { value: any; }; }) => setBookingData({ ...bookingData, name: e.target.value })}
                    className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Email Address</label>
                  <input 
                    type="email" 
                    value={bookingData.email}
                    onChange={(e) => setBookingData({ ...bookingData, email: e.target.value })}
                    className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Pickup Date</label>
                  <input 
                    type="date" 
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingData.pickup}
                    onChange={(e: { target: { value: any; }; }) => setBookingData({ ...bookingData, pickup: e.target.value })}
                    className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Return Date</label>
                  <input 
                    type="date" 
                    min={bookingData.pickup || new Date().toISOString().split('T')[0]}
                    value={bookingData.returnDate}
                    onChange={(e) => setBookingData({ ...bookingData, returnDate: e.target.value })}
                    className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors" 
                  />
                </div>
              </div>

              <div className="space-y-2 mb-8">
                <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Pickup Location</label>
                <select 
                  value={bookingData.location}
                  onChange={(e) => setBookingData({ ...bookingData, location: e.target.value })}
                  className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors appearance-none"
                >
                  <option>Gandhinagar, Gujarat</option>
                  <option>Main Office — City Center</option>
                  <option>Airport Terminal 1</option>
                  <option>Airport Terminal 2</option>
                  <option>Railway Station</option>
                </select>
              </div>

              {bookingPrice && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-bg rounded-2xl p-6 mb-8 border border-border overflow-hidden"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted">Daily Rate</span>
                      <span className="font-bold">₹{selectedCar.price.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted">Number of Days</span>
                      <span className="font-bold">{bookingPrice.days} day(s)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted">Insurance & Fees</span>
                      <span className="font-bold">₹300</span>
                    </div>
                    <div className="pt-3 border-t border-border flex justify-between items-center">
                      <span className="font-bold">Total Amount</span>
                      <span className="text-2xl font-bold text-accent font-syne">₹{bookingPrice.total.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  <div className="mt-8">
                    <div className="text-[10px] font-bold text-muted uppercase tracking-wider mb-4">Payment Method</div>
                    <div className="grid grid-cols-3 gap-3">
                      {['card', 'upi', 'netbanking'].map(m => (
                        <button 
                          key={m}
                          onClick={() => setBookingData({ ...bookingData, paymentMethod: m })}
                          className={`py-3 rounded-xl border text-xs font-bold capitalize transition-all ${
                            bookingData.paymentMethod === m ? 'bg-primary border-primary text-white' : 'bg-white border-border text-muted hover:border-primary/30'
                          }`}
                        >
                          {m === 'card' ? <CreditCard size={14} className="inline mr-1" /> : m === 'upi' ? <Smartphone size={14} className="inline mr-1" /> : <Building2 size={14} className="inline mr-1" />}
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              <button 
                onClick={bookingPrice ? confirmBooking : calculatePrice}
                className="w-full bg-primary text-white font-bold py-4 rounded-xl hover:bg-primary/90 transition-all shadow-xl shadow-primary/10"
              >
                {bookingPrice ? `Confirm & Pay ₹${bookingPrice.total.toLocaleString()}` : 'Calculate Price & Continue →'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Toast message={toast.message} show={toast.show} />
    </div>
  );
}
