import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// MOCK PAYMENT - Bypasses Razorpay for testing
export const createPaymentOrder = async (amount: number, receipt: string) => {
  try {
    console.log('🎫 Creating mock payment order...', { amount, receipt });
    
    // Mock: Generate a fake order ID
    const mockOrderId = `order_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      success: true,
      orderId: mockOrderId,
      amount,
      currency: 'INR',
      receipt
    };
  } catch (error) {
    console.error('Error creating mock order:', error);
    throw error;
  }
};

export const verifyPayment = async (
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
) => {
  try {
    console.log('✅ Mock payment verified');
    
    // Mock: Always return success
    return {
      success: true,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature
    };
  } catch (error) {
    console.error('Error verifying mock payment:', error);
    throw error;
  }
};

export const loadRazorpayScript = (): Promise<boolean> => {
  // Mock: Always return true (don't load actual script)
  console.log('ℹ️ Mock payment loaded (Razorpay script skipped)');
  return Promise.resolve(true);
};

export const initiateRazorpayPayment = async (
  orderId: string,
  amount: number,
  customerName: string,
  customerEmail: string,
  customerPhone: string,
  onSuccess: (response: any) => void,
  onError: (error: any) => void
) => {
  try {
    console.log('💳 Initiating mock payment...', {
      orderId,
      amount,
      customerName,
      customerEmail
    });

    // Simulate a payment popup delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock: Show alert and simulate payment success
    const userConfirmed = window.confirm(
      `💳 Mock Payment Test\n\nAmount: ₹${amount}\nCustomer: ${customerName}\nOrder: ${orderId}\n\nClick OK to confirm payment (No actual charge)`
    );

    if (userConfirmed) {
      // Simulate payment success
      console.log('✅ Mock payment confirmed by user');
      
      const mockResponse = {
        success: true,
        razorpay_order_id: orderId,
        razorpay_payment_id: `pay_${Math.random().toString(36).substr(2, 9)}`,
        razorpay_signature: `sig_${Math.random().toString(36).substr(2, 9)}`
      };
      
      onSuccess(mockResponse);
    } else {
      console.log('❌ Mock payment cancelled by user');
      onError('Payment cancelled by user');
    }
  } catch (error) {
    console.error('Error in mock payment:', error);
    onError(error);
  }
};
