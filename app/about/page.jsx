'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Users, Target, Lightbulb, Award } from 'lucide-react';
import Footer from '@/components/Footer';

function AboutUs() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 full-viewport">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-purple-600">VoiceMentorAI</span>
          </Link>
          <Link 
            href="/" 
            className="inline-flex items-center text-purple-600 hover:text-purple-700"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            About VoiceMentorAI
          </h1>
          <p className="text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
            We're revolutionizing interview preparation with AI-powered voice coaching, 
            helping job seekers land their dream careers with confidence.
          </p>
        </div>

        {/* Mission Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-purple-100 rounded-full p-3">
              <Target className="h-8 w-8 text-purple-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Our Mission</h2>
          </div>
          <p className="text-lg text-gray-700 leading-relaxed">
            To democratize interview success by providing AI-powered coaching that's accessible, 
            personalized, and effective. We believe everyone deserves the opportunity to showcase 
            their best self in interviews, regardless of their background or experience level.
          </p>
        </div>

        {/* Values Section */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-blue-100 rounded-full p-3">
                <Lightbulb className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Innovation</h3>
            </div>
            <p className="text-gray-700">
              We leverage cutting-edge AI technology to provide real-time feedback 
              and personalized coaching that adapts to each user's unique needs.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-green-100 rounded-full p-3">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Accessibility</h3>
            </div>
            <p className="text-gray-700">
              Quality interview coaching should be available to everyone. We make 
              professional-grade preparation tools accessible and affordable.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-yellow-100 rounded-full p-3">
                <Award className="h-6 w-6 text-yellow-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Excellence</h3>
            </div>
            <p className="text-gray-700">
              We're committed to delivering the highest quality experience, 
              continuously improving our AI models and user interface.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-purple-100 rounded-full p-3">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Results</h3>
            </div>
            <p className="text-gray-700">
              Our focus is on measurable outcomes - helping users improve their 
              interview performance and land the jobs they want.
            </p>
          </div>
        </div>

        {/* Story Section */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8 text-white mb-12">
          <h2 className="text-3xl font-bold mb-6">Our Story</h2>
          <p className="text-lg leading-relaxed mb-4">
            VoiceMentorAI was born from the recognition that interview skills are crucial 
            for career success, yet many talented individuals struggle with interview anxiety 
            and lack access to quality coaching.
          </p>
          <p className="text-lg leading-relaxed mb-4">
            Our team of AI researchers, career coaches, and software engineers came together 
            to create a solution that combines the personalization of human coaching with 
            the scalability and accessibility of artificial intelligence.
          </p>
          <p className="text-lg leading-relaxed">
            Today, we're proud to help thousands of job seekers improve their interview 
            skills and achieve their career goals through our AI-powered platform.
          </p>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Ready to Transform Your Interview Skills?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of successful job seekers who've improved their interview performance with VoiceMentorAI.
          </p>
          <Link 
            href="/auth"
            className="inline-flex items-center px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
          >
            Get Started Today
          </Link>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default AboutUs;
