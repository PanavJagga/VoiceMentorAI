'use client';

import { ArrowRight, Mic, LogOut } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from './provider';
import { supabase } from '@/lib/supabaseClient';
import { toast } from 'sonner';
import Footer from '@/components/Footer';
import HeroWaveform from '@/components/HeroWaveform';

export default function VoiceMentorAI() {
  const router = useRouter();
  const { user, setUser } = useUser ? useUser() : { user: null, setUser: null };
  const featuresRef = useRef(null);
  const pricingRef = useRef(null);
  const testimonialsRef = useRef(null);
  const [openFAQ, setOpenFAQ] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const faqRef = useRef(null);

  // Handle OAuth callback and auto-redirect
  useEffect(() => {
    // Check if this is an OAuth callback
    if (window.location.hash.includes('access_token')) {
      router.push('/auth/callback' + window.location.hash);
      return;
    }

    // Check if user just logged out
    const justLoggedOut = sessionStorage.getItem('justLoggedOut');
    if (justLoggedOut) {
      sessionStorage.removeItem('justLoggedOut');
      setAuthLoading(false);
      return;
    }

    // Keep logged-in users on landing page (no auto-redirect)
    // Users can manually navigate to dashboard if needed

    setAuthLoading(false);
  }, [user, router]);

  useEffect(() => {
    const revealItems = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return undefined;
    }

    document.documentElement.classList.add('landing-motion-ready');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -48px 0px' });

    revealItems.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('landing-motion-ready');
    };
  }, []);



  const handleScrollToFeatures = (e) => {
    e.preventDefault();
    if (featuresRef.current) {
      featuresRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollToPricing = (e) => {
    e.preventDefault();
    if (pricingRef.current) {
      pricingRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollToTestimonials = (e) => {
    e.preventDefault();
    if (testimonialsRef.current) {
      testimonialsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollToFAQ = (e) => {
    e.preventDefault();
    if (faqRef.current) {
      faqRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const toggleFAQ = (index) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  const handleDashboardNavigation = (e) => {
    e.preventDefault();

    if (user?.email) {
      router.push('/dashboard');
    } else {
      toast.error('Please log in to access the dashboard');
      router.push('/auth');
    }
  };

  const testimonials = [
    {
      name: "Maria G.",
      role: "HR Recruiter",
      quote: "We use VoiceMentorAI to pre-screen candidates. It's saved us countless hours and helps us identify strong communicators early on. Highly recommend!",
      avatar: "MG",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face",
      imageHint: "woman professional"
    },
    {
      name: "Sarah L.",
      role: "Software Engineering Student",
      quote: "VoiceMentorAI was a game-changer for my tech interviews. The AI feedback helped me sound so much more confident and professional. I landed my dream internship!",
      avatar: "SL",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=150&h=150&fit=crop&crop=face",
      imageHint: "student portrait"
    },
    {
      name: "David C.",
      role: "Marketing Manager",
      quote: "As someone switching careers, I was nervous about interviews. This tool gave me the practice I needed. The session playback feature is fantastic for self-review.",
      avatar: "DC",
      image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face",
      imageHint: "man professional"
    },
  ];

  // We no longer need these states since we're using shadcn carousel

  return (
    <div className="min-h-screen bg-white flex flex-col pb-0 md:pb-0" style={{ minHeight: '100vh', minHeight: '100dvh' }}>
      {/* Top Navigation */}
      <nav
        className="w-full flex items-center justify-between px-4 md:px-8 py-4 md:py-6 border-b border-gray-100 fixed top-0 left-0 bg-white z-50"
        style={{ fontFamily: 'var(--font-geist-sans)' }}
      >
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <span
            className="text-2xl font-bold tracking-tight"
            style={{ color: '#8b5cf6' }}
          >
            VoiceMentorAI
          </span>
        </div>
        <div className="hidden md:flex items-center justify-center gap-6 flex-1">
          <a
            href="#features"
            onClick={handleScrollToFeatures}
            className="text-gray-700 hover:text-primary transition font-medium cursor-pointer"
          >
            Features
          </a>
          <a
            href="#pricing"
            onClick={handleScrollToPricing}
            className="text-gray-700 hover:text-primary transition font-medium cursor-pointer"
          >
            Pricing
          </a>
          <a
            href="#testimonials"
            onClick={handleScrollToTestimonials}
            className="text-gray-700 hover:text-primary transition font-medium cursor-pointer"
          >
            Testimonials
          </a>
          <a
            href="#faq"
            onClick={handleScrollToFAQ}
            className="text-gray-700 hover:text-primary transition font-medium cursor-pointer"
          >
            FAQ
          </a>
        </div>
        <div className="flex items-center gap-2">
          {user && (user.picture || user.email) ? (
            <>
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="hidden sm:inline-flex">
                  Dashboard
                </Button>
              </Link>
              <button
                onClick={async () => {
                  console.log('Landing page logout clicked');
                  try {
                    // Sign out from Supabase
                    console.log('Calling supabase.auth.signOut()');
                    const { error } = await supabase.auth.signOut();
                    if (error) {
                      console.error('Logout error:', error);
                      toast.error('Failed to log out. Please try again.');
                      return;
                    }
                    console.log('Supabase signOut successful');

                    // Set flag to prevent auto-redirect to dashboard
                    sessionStorage.setItem('justLoggedOut', 'true');

                    // Clear user state
                    setUser && setUser(null);

                    // Show success message
                    toast.success('Logged out successfully!');

                    // Force page reload to clear any cached data
                    window.location.reload();
                  } catch (error) {
                    console.error('Unexpected logout error:', error);
                    toast.error('Failed to log out. Please try again.');
                  }
                }}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-sm font-medium"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/auth" className="hidden sm:block">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
              <Button
                size="sm"
                onClick={handleDashboardNavigation}
                className="bg-[#8b5cf6] text-white hover:bg-[#7c3aed] text-xs px-3 sm:hidden"
              >
                Login
              </Button>
              <Button
                size="sm"
                onClick={handleDashboardNavigation}
                className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white hidden sm:inline-flex"
              >
                Try for Free
              </Button>
            </>
          )}
        </div>
      </nav>
      <style jsx global>{`
        nav a:hover {
          color: #8b5cf6 !important;
        }
      `}</style>

      {/* Hero Section */}
      <section id="hero" className="hero-section relative w-full overflow-hidden bg-white">
        <HeroWaveform />
        <div className="hero-content container relative z-10 grid min-h-[80vh] grid-cols-1 items-center gap-10 px-4 pb-14 pt-24 sm:min-h-[85vh] sm:px-6 sm:pt-28 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-8 lg:pt-28">
          <div className="hero-copy mx-auto flex max-w-2xl flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-violet-700">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-500" /> Interview practice, tuned to you
          </div>
          <h1 className="max-w-2xl text-4xl font-bold leading-[1.08] tracking-[-0.055em] text-gray-950 sm:text-5xl md:text-6xl">
            Master Your Interviews with <span className="hero-title-accent">AI-Powered Voice Training</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-gray-600 sm:text-lg sm:leading-8">
            Get real-time feedback, practice with tailored questions, and land your dream job.
            Perfect for students, job seekers, and HR professionals.
          </p>
          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row lg:justify-start">
            <Button
              size="lg"
              onClick={handleDashboardNavigation}
              className="group h-12 w-full bg-[#7651e8] px-6 text-white shadow-lg shadow-violet-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#6842d8] sm:w-auto"
            >
              <span className="hidden sm:inline">Start Interview Now</span>
              <span className="sm:hidden">Start Interview</span>
              <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 md:h-5 md:w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={handleDashboardNavigation}
              className="h-12 w-full border-gray-300 px-6 transition-all duration-300 hover:-translate-y-0.5 sm:w-auto"
            >
              Try for Free
            </Button>
          </div>
          <div className="mt-5 flex items-center gap-2 text-xs font-medium text-gray-500">
            <span className="flex -space-x-2"><span className="h-6 w-6 rounded-full border-2 border-white bg-violet-200" /><span className="h-6 w-6 rounded-full border-2 border-white bg-blue-200" /><span className="h-6 w-6 rounded-full border-2 border-white bg-amber-200" /></span>
            Build confidence, one answer at a time
          </div>
          </div>
          <div className="hero-preview mx-auto w-full max-w-md lg:max-w-none">
            <div className="preview-topline"><span className="preview-dot" /> LIVE PRACTICE <span className="ml-auto text-gray-400">00:42</span></div>
            <div className="preview-question"><span className="preview-label">QUESTION 01</span><p>Tell me about a challenge you solved.</p></div>
            <div className="preview-wave" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <span key={i} style={{ '--bar': `${12 + Math.abs(Math.sin(i * 0.7) * 38)}px`, '--delay': `${i * 22}ms` }} />)}</div>
            <div className="preview-bottom"><span className="preview-mic"><Mic className="h-4 w-4" /></span><span><strong>Listening</strong><small>Your response is being analyzed</small></span><span className="preview-levels"><i /><i /><i /><i /><i /></span></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        ref={featuresRef}
        data-reveal
        className="landing-reveal w-full bg-gray-50 px-4 md:px-8 py-12 sm:py-16 md:py-20"
        style={{ fontFamily: 'var(--font-geist-sans)' }}
      >
        <div className="w-full max-w-6xl mx-auto">
          <h1
            className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-4 text-gray-900 px-4"
            style={{ letterSpacing: '-0.03em' }}
          >
            Unlock Your Full Potential
          </h1>
          <p className="text-center text-base sm:text-lg text-gray-600 mb-8 sm:mb-12 md:mb-16 max-w-2xl mx-auto px-4">
            Explore the powerful features that make VoiceMentorAI the ultimate interview coach.
          </p>
          <div className="landing-stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 px-4">
            <div className="flex flex-col items-start p-6 rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="w-12 h-12 bg-[#8b5cf6] rounded-lg flex items-center justify-center mb-4">
                <Mic className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Real-time Voice Interaction
              </h3>
              <p className="text-gray-600 text-base leading-relaxed">
                Engage in a natural, conversational interview experience with instant analysis.
              </p>
            </div>
            <div className="flex flex-col items-start p-6 rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="w-12 h-12 bg-[#8b5cf6] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Multilingual Support
              </h3>
              <p className="text-gray-600 text-base leading-relaxed">
                Practice in multiple languages to prepare for global opportunities. (Premium)
              </p>
            </div>
            <div className="flex flex-col items-start p-6 rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="w-12 h-12 bg-[#8b5cf6] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Session Recording & Playback
              </h3>
              <p className="text-gray-600 text-base leading-relaxed">
                Review your past interviews to track your progress and identify areas for improvement.
              </p>
            </div>
            <div className="flex flex-col items-start p-6 rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="w-12 h-12 bg-[#8b5cf6] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Industry-Specific Templates
              </h3>
              <p className="text-gray-600 text-base leading-relaxed">
                Use curated question sets for tech, finance, HR, and more to get relevant practice.
              </p>
            </div>
            <div className="flex flex-col items-start p-6 rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="w-12 h-12 bg-[#8b5cf6] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Custom Question Uploads
              </h3>
              <p className="text-gray-600 text-base leading-relaxed">
                HR professionals can upload their own questions to standardize screening.
              </p>
            </div>
            <div className="flex flex-col items-start p-6 rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="w-12 h-12 bg-[#8b5cf6] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Admin & Dashboard Tools
              </h3>
              <p className="text-gray-600 text-base leading-relaxed">
                Manage candidates, review interviews, and gain insights with a powerful dashboard. (Premium)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section
        id="pricing"
        ref={pricingRef}
        data-reveal
        className="landing-reveal w-full min-h-[60vh] flex flex-col justify-center bg-white px-4 md:px-8 py-16 md:py-24"
        style={{ fontFamily: 'var(--font-geist-sans)' }}
      >
        <div className="w-full max-w-6xl mx-auto">
          <h1
            className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-4 text-gray-900 px-4"
            style={{ letterSpacing: '-0.03em' }}
          >
            Choose Your Plan
          </h1>
          <p className="text-center text-base sm:text-lg text-gray-600 mb-12 md:mb-16 max-w-2xl mx-auto px-4">
            Start for free or unlock powerful features with our premium plan.
          </p>
          <div className="landing-stagger flex flex-col md:flex-row gap-6 md:gap-8 justify-center items-stretch max-w-4xl mx-auto px-4">
            {/* Free Plan */}
            <div className="flex-1 bg-white rounded-2xl border border-gray-200 p-8 flex flex-col">
              <h2 className="font-bold text-2xl mb-2 text-gray-900">Free</h2>
              <p className="text-gray-600 mb-6">
                Get started with basic features.
              </p>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">$0</span>
                <span className="text-gray-600 ml-1">/month</span>
              </div>
              <ul className="space-y-3 mb-8 flex-grow">
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700"><strong>3 Interview Credits</strong> per month</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">AI-Generated Questions</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Basic AI Feedback & Reports</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Email Support</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-400">Unlimited Interviews</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-400">Advanced Analytics</span>
                </li>
              </ul>
              <Button
                variant="outline"
                className="w-full"
                onClick={handleDashboardNavigation}
              >
                Get Started
              </Button>
            </div>
            {/* Premium Plan */}
            <div className="flex-1 bg-white rounded-2xl border-2 border-[#8b5cf6] p-8 flex flex-col relative">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#8b5cf6] text-white text-sm font-medium px-4 py-1 rounded-full">
                Most Popular
              </span>
              <h2 className="font-bold text-2xl mb-2 text-gray-900 mt-2">
                Premium
              </h2>
              <p className="text-gray-600 mb-6">
                Unlock all features to supercharge your preparation.
              </p>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">$19</span>
                <span className="text-gray-600 ml-1">/month</span>
              </div>
              <ul className="space-y-3 mb-8 flex-grow">
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700"><strong>Unlimited Interview Credits</strong></span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">All Interview Templates</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Advanced Feedback & Analysis</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Session Recording & Playback</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Multilingual Support</span>
                </li>
              </ul>
              <Button
                className="w-full bg-[#8b5cf6] text-white hover:bg-[#7c3aed]"
                onClick={() => router.push('/premium')}
              >
                Go Premium
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section
        id="testimonials"
        ref={testimonialsRef}
        data-reveal
        className="landing-reveal bg-gray-50 py-16 md:py-24"
        style={{ fontFamily: 'var(--font-geist-sans)' }}
      >
        <div className="container mx-auto px-4 md:px-8">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-gray-900">
              Trusted by Ambitious Professionals
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              See what our users are saying about VoiceMentorAI.
            </p>
          </div>
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="mx-auto w-full max-w-4xl"
          >
            <CarouselContent className="landing-stagger">
              {testimonials.map((testimonial, index) => (
                <CarouselItem key={index} className="md:basis-1/2">
                  <div className="p-1">
                    <Card>
                      <CardContent className="flex flex-col items-center p-6 text-center">
                        <p className="mb-4 text-lg italic text-gray-700">
                          "{testimonial.quote}"
                        </p>
                        <div className="mt-4 flex items-center">
                          <Avatar className="w-12 h-12">
                            <AvatarImage
                              src={testimonial.image}
                              alt={testimonial.name}
                              data-ai-hint={testimonial.imageHint}
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-600 text-white font-semibold">
                              {testimonial.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <div className="ml-4 text-left">
                            <p className="font-semibold text-gray-900">{testimonial.name}</p>
                            <p className="text-sm text-gray-500">
                              {testimonial.role}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        id="faq"
        ref={faqRef}
        data-reveal
        className="landing-reveal w-full min-h-[60vh] flex flex-col justify-center bg-white px-4 md:px-8 py-16 md:py-24"
        style={{ fontFamily: 'var(--font-geist-sans)' }}
      >
        <div className="w-full max-w-4xl mx-auto">
          <h2
            className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-12 md:mb-16 text-gray-900 px-4"
            style={{ letterSpacing: '-0.03em' }}
          >
            Frequently Asked Questions
          </h2>
          <div className="landing-stagger space-y-4">
            {/* FAQ Item 1 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleFAQ(0)}
                className="w-full px-4 md:px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
              >
                <span className="font-medium text-gray-900 text-sm md:text-base pr-4">Who is VoiceMentorAI for?</span>
                <svg
                  className={`w-5 h-5 text-gray-500 faq-chevron flex-shrink-0 ${openFAQ === 0 ? 'rotate' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`faq-answer ${openFAQ === 0 ? 'open' : ''}`}>
                <div className="px-4 md:px-6 pb-4 text-gray-600 text-sm md:text-base leading-relaxed">
                  VoiceMentorAI is designed for job seekers, students preparing for interviews, career changers, and HR professionals. Whether you're a recent graduate looking for your first job, an experienced professional switching careers, or an HR manager wanting to standardize your interview process, our platform provides the tools you need to succeed.
                </div>
              </div>
            </div>

            {/* FAQ Item 2 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleFAQ(1)}
                className="w-full px-4 md:px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
              >
                <span className="font-medium text-gray-900 text-sm md:text-base pr-4">How does the AI analysis work?</span>
                <svg
                  className={`w-5 h-5 text-gray-500 faq-chevron flex-shrink-0 ${openFAQ === 1 ? 'rotate' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`faq-answer ${openFAQ === 1 ? 'open' : ''}`}>
                <div className="px-4 md:px-6 pb-4 text-gray-600 text-sm md:text-base leading-relaxed">
                  Our AI analyzes your speech patterns, tone, pace, clarity, and content quality in real-time. It evaluates factors like confidence level, filler words usage, response structure, and relevance to the question asked. The system provides instant feedback on areas for improvement and highlights your strengths, helping you refine your interview skills with each practice session.
                </div>
              </div>
            </div>

            {/* FAQ Item 3 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleFAQ(2)}
                className="w-full px-4 md:px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
              >
                <span className="font-medium text-gray-900 text-sm md:text-base pr-4">What's the difference between the Free and Premium plans?</span>
                <svg
                  className={`w-5 h-5 text-gray-500 faq-chevron flex-shrink-0 ${openFAQ === 2 ? 'rotate' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`faq-answer ${openFAQ === 2 ? 'open' : ''}`}>
                <div className="px-4 md:px-6 pb-4 text-gray-600 text-sm md:text-base leading-relaxed">
                  The Free plan includes 3 interview credits per month, AI-generated questions, and basic feedback reports. The Premium plan ($19/month) offers unlimited interview credits, advanced AI analysis, session recording & playback, multilingual support, and admin dashboard tools for HR professionals. Premium users also get priority support and access to new features first.
                </div>
              </div>
            </div>

            {/* FAQ Item 4 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleFAQ(3)}
                className="w-full px-4 md:px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
              >
                <span className="font-medium text-gray-900 text-sm md:text-base pr-4">Can I use my own list of questions?</span>
                <svg
                  className={`w-5 h-5 text-gray-500 faq-chevron flex-shrink-0 ${openFAQ === 3 ? 'rotate' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`faq-answer ${openFAQ === 3 ? 'open' : ''}`}>
                <div className="px-4 md:px-6 pb-4 text-gray-600 text-sm md:text-base leading-relaxed">
                  Yes! Both Free and Premium users can upload custom questions. This feature is particularly valuable for HR professionals who want to standardize their interview process or for individuals preparing for specific company interviews. You can create custom question sets, organize them by categories, and practice with questions tailored to your industry or role.
                </div>
              </div>
            </div>

            {/* FAQ Item 5 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleFAQ(4)}
                className="w-full px-4 md:px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
              >
                <span className="font-medium text-gray-900 text-sm md:text-base pr-4">Is my data secure?</span>
                <svg
                  className={`w-5 h-5 text-gray-500 faq-chevron flex-shrink-0 ${openFAQ === 4 ? 'rotate' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`faq-answer ${openFAQ === 4 ? 'open' : ''}`}>
                <div className="px-4 md:px-6 pb-4 text-gray-600 text-sm md:text-base leading-relaxed">
                  Absolutely. We take data security seriously and use enterprise-grade encryption to protect your information. All voice recordings and personal data are encrypted both in transit and at rest. We comply with GDPR and other privacy regulations, and you have full control over your data - you can delete your recordings and account at any time. We never share your personal information with third parties.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
