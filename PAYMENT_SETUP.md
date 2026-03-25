# Razorpay Payment Integration Guide

## Overview
The Vihat Ma Car Rent website now integrates with Razorpay for secure payment processing. Users can pay via:
- **Google Pay**
- **UPI**
- **Debit/Credit Card**
- **Net Banking**
- **Wallets**

## Current Setup (Test Mode)

### Test Credentials
```
Razorpay Key ID: rzp_test_1234567890
Razorpay Key Secret: test_secret_key
Test Card: 4111 1111 1111 1111 (any future expiry, any CVV)
```

## How to Run

### Start Both Backend & Frontend Together
```bash
npm start
```

This will run:
- **Frontend**: http://localhost:3000
- **Backend/Payment Server**: http://localhost:5000

### Or Run Separately
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run dev
```

## Setting Up Real Razorpay Account

### Step 1: Create Razorpay Account
1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up or login
3. Complete KYC verification

### Step 2: Get Your Credentials
1. Go to **Settings → API Keys**
2. Copy your **Key ID** and **Key Secret**

### Step 3: Update Environment Variables
Update `.env` file:
```env
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_secret_key_here
VITE_RAZORPAY_KEY=rzp_live_xxxxxxxxxxxxx
VITE_API_URL=http://localhost:5000
PORT=5000
```

### Step 4: Test with Real Account
- Use test card `4111 1111 1111 1111` first (test mode)
- Switch to live mode after verification

## Payment Flow
1. User selects car and enters booking details
2. Clicks "Confirm Booking"
3. Payment order created via backend API
4. Razorpay payment popup appears
5. User selects payment method (Google Pay, UPI, etc.)
6. Payment verified with Razorpay
7. Booking confirmed in database

## File Structure
```
src/
  utils/
    payment.ts          # Payment integration functions
  App.tsx              # Main app with payment flow

server.js             # Backend payment server
.env                  # Environment variables
```

## Available Payment Methods (Auto-detected by Razorpay)

Based on customer's device and location:
- **Google Pay** - Most popular in India
- **UPI** (PhonePe, Google Pay, BHIM)
- **Debit/Credit Cards**
- **Wallets** (Google Pay, Paytm)
- **Net Banking**
- **EMI Options**

## Testing Payments

### Test Card Details
```
Card Number: 4111 1111 1111 1111
Expiry: Any future month/year
CVV: Any 3 digits
OTP: 123456 (if prompted)
```

### Common Test Scenarios
- **Successful Payment**: Use test card as-is
- **Failed Payment**: Card ending in 0002 (e.g., 4111 1111 1111 0002)

## Troubleshooting

### Payment popup not showing
- Check browser console for errors
- Ensure Razorpay script loaded: `https://checkout.razorpay.com/v1/checkout.js`
- Verify API_URL is correct in .env

### Order creation fails
- Check backend is running on port 5000
- Verify RAZORPAY_KEY_ID and KEY_SECRET are correct
- Check browser console and server logs

### Payment verification fails
- Verify signatures match in backend
- Check Razorpay key secret is correct
- Ensure payment status is "captured"

## Production Deployment

### 1. Update Environment
```env
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_live_secret_key
VITE_API_URL=https://your-api-domain.com
VITE_RAZORPAY_KEY=rzp_live_xxxxxxxxxxxxx
```

### 2. Deploy Backend
- Deploy `server.js` to a server (Heroku, Railway, AWS, etc.)
- Update `VITE_API_URL` to match backend domain

### 3. Build & Deploy Frontend
```bash
npm run build
```
Deploy the `dist` folder to Vercel, Netlify, or other hosting.

### 4. Enable Live Mode
Go to Razorpay Dashboard → Settings → API Keys → Switch to **Live Keys**

## Security Notes
- Never commit `.env` with real credentials
- Use environment variables in deployment
- Validate all payments on backend
- Use HTTPS in production
- Keep Razorpay SDK updated

## Support
- [Razorpay Documentation](https://razorpay.com/docs/)
- [Razorpay Support](mailto:support@razorpay.com)
