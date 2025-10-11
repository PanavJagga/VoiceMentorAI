'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Crown, ArrowLeft, CreditCard, Shield, Zap } from 'lucide-react';
import Link from 'next/link';
import { useUser } from '@/app/provider';
import { toast } from 'sonner';
import Footer from '@/components/Footer';

function PremiumPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const { user } = useUser();

  // Check if Razorpay script is loaded
  useEffect(() => {
    const checkRazorpayLoaded = () => {
      if (typeof window !== 'undefined' && window.Razorpay) {
        setRazorpayLoaded(true);
      } else {
        // Retry after a short delay
        setTimeout(checkRazorpayLoaded, 500);
      }
    };

    checkRazorpayLoaded();

    // Mobile-specific: Add touch event support
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) {
      // Prevent zoom on double tap for payment forms
      let lastTouchEnd = 0;
      const preventZoom = (e) => {
        const now = (new Date()).getTime();
        if (now - lastTouchEnd <= 300) {
          e.preventDefault();
        }
        lastTouchEnd = now;
      };

      document.addEventListener('touchend', preventZoom, { passive: false });

      return () => {
        document.removeEventListener('touchend', preventZoom);
      };
    }
  }, []);

  const handleRazorpayPayment = async () => {
    if (!user?.email) {
      toast.error('Please login to upgrade to premium');
      return;
    }

    // Check if Razorpay script is loaded
    if (typeof window === 'undefined' || typeof window.Razorpay === 'undefined') {
      toast.error('Payment system is loading. Please wait a moment and try again.');
      return;
    }

    setLoading(true);

    try {
      // Step 1: Create order on server
      const orderResponse = await fetch('/api/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: 1499, // ₹1,499
          currency: 'INR',
        }),
      });

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(orderData.error || 'Failed to create order');
      }

      // Step 2: Detect if user is on mobile
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

      // Step 3: Initialize Razorpay checkout with mobile optimization
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'VoiceMentorAI',
        description: 'Premium Plan - Unlimited Interviews',
        order_id: orderData.orderId,
        handler: async function (response) {
          // Step 4: Verify payment on server
          try {
            const verifyResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                userEmail: user.email,
              }),
            });

            const verifyData = await verifyResponse.json();

            if (verifyResponse.ok) {
              toast.success('🎉 Premium activated successfully!');
              // Trigger credit refresh events
              window.dispatchEvent(new CustomEvent('refreshCredits'));
              window.dispatchEvent(new CustomEvent('refreshDashboard'));
              router.push('/dashboard');
            } else {
              throw new Error(verifyData.error || 'Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            toast.error('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user.name || '',
          email: user.email || '',
          contact: user.phone || '',
        },
        theme: {
          color: '#8B5CF6',
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          },
          // Mobile-specific modal settings
          confirm_close: true,
          escape: true,
          animation: true,
          backdrop_close: false,
          // Mobile input handling
          handleback: true,
          // Ensure modal is responsive
          responsive: true
        },
        // Mobile optimization settings
        config: {
          display: {
            blocks: {
              banks: {
                name: 'Pay using UPI/Cards/NetBanking',
                instruments: [
                  {
                    method: 'upi'
                  },
                  {
                    method: 'card'
                  },
                  {
                    method: 'netbanking'
                  }
                ]
              }
            },
            sequence: ['block.banks'],
            preferences: {
              show_default_blocks: true
            }
          }
        },
        // Mobile-specific settings for input handling
        readonly: {
          email: false,
          contact: false,
          name: false
        },
        // Retry settings for mobile networks
        retry: {
          enabled: true,
          max_count: 3
        },
        // Mobile-specific timeout
        timeout: 300,
        // Remember customer for future payments
        remember_customer: false
      };

      // Check if Razorpay is loaded
      if (typeof window.Razorpay === 'undefined') {
        toast.error('Payment system not loaded. Please refresh and try again.');
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay(options);

      // Add error handlers for mobile
      rzp.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);
        toast.error(`Payment failed: ${response.error.description || 'Please try again'}`);
        setLoading(false);
      });

      // Mobile-specific: Add network error handling
      rzp.on('payment.error', function (response) {
        console.error('Payment error:', response);
        toast.error('Payment error occurred. Please check your connection and try again.');
        setLoading(false);
      });

      // Mobile-specific: Ensure viewport is set correctly before opening
      if (isMobile) {
        // Temporarily disable zoom to prevent input issues
        const viewport = document.querySelector('meta[name=viewport]');
        const originalContent = viewport ? viewport.content : '';
        if (viewport) {
          viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
        }

        // Restore viewport after a delay
        setTimeout(() => {
          if (viewport) {
            viewport.content = originalContent || 'width=device-width, initial-scale=1, viewportFit=cover';
          }
        }, 1000);
      }

      // Open payment modal
      try {
        rzp.open();
      } catch (openError) {
        console.error('Error opening Razorpay:', openError);
        toast.error('Unable to open payment window. Please try again.');
        setLoading(false);
      }

    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Failed to initiate payment. Please try again.');
      setLoading(false);
    }
  };

  const premiumFeatures = [
    {
      icon: <Zap className="h-6 w-6 text-yellow-500" />,
      title: "Unlimited Interview Credits",
      description: "Create as many interviews as you need without any restrictions"
    },
    {
      icon: <Shield className="h-6 w-6 text-blue-500" />,
      title: "Advanced AI Analysis",
      description: "Get detailed insights and comprehensive feedback reports"
    },
    {
      icon: <CreditCard className="h-6 w-6 text-green-500" />,
      title: "Priority Support",
      description: "24/7 premium support with faster response times"
    },
    {
      icon: <Crown className="h-6 w-6 text-purple-500" />,
      title: "Exclusive Features",
      description: "Access to beta features and premium interview templates"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50" style={{ minHeight: '100vh', minHeight: '100dvh' }}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-purple-600">VoiceMentorAI</span>
          </Link>
          <Link href="/dashboard">
            <Button className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-full p-4">
              <Crown className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Upgrade to Premium
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Unlock unlimited interviews and advanced features to supercharge your hiring process
          </p>
        </div>

        {/* Pricing Card */}
        <Card className="max-w-md mx-auto mb-12 border-2 border-purple-200 shadow-xl overflow-hidden p-0">
          <CardHeader className="text-center bg-gradient-to-r from-purple-600 to-blue-600 text-white py-8 px-6 m-0">
            <CardTitle className="text-2xl font-bold mb-3">Premium Plan</CardTitle>
            <div className="text-4xl font-bold mb-2">
              ₹1,499<span className="text-lg font-normal">/month</span>
            </div>
            <p className="text-purple-100 text-sm">Everything you need for unlimited interviews</p>
          </CardHeader>
          <CardContent className="p-6">
            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-3 py-1">
                <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span className="text-gray-700 text-sm"><strong>Unlimited Interview Credits</strong></span>
              </li>
              <li className="flex items-center gap-3 py-1">
                <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span className="text-gray-700 text-sm">Advanced AI Analysis & Reports</span>
              </li>
              <li className="flex items-center gap-3 py-1">
                <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span className="text-gray-700 text-sm">Priority Customer Support</span>
              </li>
              <li className="flex items-center gap-3 py-1">
                <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span className="text-gray-700 text-sm">Session Recording & Playback</span>
              </li>
              <li className="flex items-center gap-3 py-1">
                <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span className="text-gray-700 text-sm">Multilingual Support</span>
              </li>
              <li className="flex items-center gap-3 py-1">
                <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span className="text-gray-700 text-sm">Admin Dashboard Tools</span>
              </li>
            </ul>

            <Button
              onClick={handleRazorpayPayment}
              disabled={loading || !razorpayLoaded}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3 text-base font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : !razorpayLoaded ? 'Loading Payment System...' : 'Upgrade Now with Razorpay'}
            </Button>
          </CardContent>
        </Card>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {premiumFeatures.map((feature, index) => (
            <Card key={index} className="p-6 hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-start gap-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* FAQ Section */}
        <Card className="p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                What happens to my free credits when I upgrade?
              </h3>
              <p className="text-gray-600">
                Your free credits will be replaced with unlimited access. You'll never have to worry about running out of interview credits again.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Can I cancel my subscription anytime?
              </h3>
              <p className="text-gray-600">
                Yes, you can cancel your premium subscription at any time. You'll continue to have premium access until the end of your billing period.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Is my payment information secure?
              </h3>
              <p className="text-gray-600">
                Absolutely! We use Razorpay's secure payment processing, which is PCI DSS compliant and uses industry-standard encryption.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default PremiumPage;
