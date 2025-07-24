import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

export async function POST(req) {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      userEmail 
    } = await req.json();

    // Verify payment signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Payment verification failed' },
        { status: 400 }
      );
    }

    // Payment is verified, update user to premium
    console.log('Updating user to premium:', userEmail);
    const { data, error } = await supabase
      .from('Users')
      .update({
        isPremium: true,
        premiumActivatedAt: new Date().toISOString(),
        razorpayPaymentId: razorpay_payment_id,
        razorpayOrderId: razorpay_order_id
      })
      .eq('email', userEmail);

    if (error) {
      console.error('Error updating user to premium:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      return NextResponse.json(
        { error: `Failed to activate premium: ${error.message}` },
        { status: 500 }
      );
    }

    console.log('User updated successfully:', data);

    return NextResponse.json({
      success: true,
      message: 'Payment verified and premium activated'
    });

  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json(
      { error: 'Payment verification failed' },
      { status: 500 }
    );
  }
}
