import React, { useState } from 'react';
import Link from 'next/link';
import { Github, Twitter, Linkedin, ChevronDown, ChevronUp } from 'lucide-react';

function Footer() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <>
      {/* Desktop Footer */}
      <footer className="hidden md:block bg-white border-t border-gray-200 py-12">
        <div className="max-w-6xl mx-auto px-4">

        {/* Desktop Grid */}
        <div className="hidden md:grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-16">
          {/* Brand Section */}
          <div className="col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl font-bold text-purple-600">🎤 VoiceMentorAI</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed max-w-[200px]">
              The ultimate AI platform for interview preparation and hiring.
            </p>
          </div>

          {/* Product Section */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Product</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/#features" className="text-gray-600 hover:text-purple-600 transition-colors text-sm cursor-pointer">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="text-gray-600 hover:text-purple-600 transition-colors text-sm cursor-pointer">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/#testimonials" className="text-gray-600 hover:text-purple-600 transition-colors text-sm cursor-pointer">
                  Testimonials
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="text-gray-600 hover:text-purple-600 transition-colors text-sm cursor-pointer">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Section */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Company</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/about" className="text-gray-600 hover:text-purple-600 transition-colors text-sm cursor-pointer">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-600 hover:text-purple-600 transition-colors text-sm cursor-pointer">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Section */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Legal</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/terms" className="text-gray-600 hover:text-purple-600 transition-colors text-sm cursor-pointer">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-gray-600 hover:text-purple-600 transition-colors text-sm cursor-pointer">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section - Desktop Only */}
        <div className="hidden md:flex border-t border-gray-200 mt-8 pt-8 flex-col md:flex-row justify-between items-center">
          <p className="text-gray-500 text-sm mb-4 md:mb-0">
            © 2025 VoiceMentorAI. All rights reserved.
          </p>

          {/* Social Links */}
          <div className="flex items-center space-x-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              aria-label="GitHub"
            >
              <Github className="h-5 w-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              aria-label="Twitter"
            >
              <Twitter className="h-5 w-5" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-5 w-5" />
            </a>
          </div>
        </div>
        </div>
      </footer>

      {/* Mobile Footer - Responsive */}
      <div className="md:hidden">
        {/* Mobile Dropdown Footer */}
        <div className="bg-white border-t border-gray-200 pb-safe">
          {/* Dropdown Button */}
          <button
            onClick={toggleDropdown}
            className="w-full flex items-center justify-between px-4 py-4 bg-white hover:bg-gray-50 transition-all duration-300 ease-in-out border-b border-gray-100"
          >
            <span className="font-semibold text-gray-900">About VoiceMentorAI</span>
            <div className={`transform transition-transform duration-300 ease-in-out ${isDropdownOpen ? 'rotate-180' : 'rotate-0'}`}>
              <ChevronDown className="h-5 w-5 text-gray-600" />
            </div>
          </button>

          {/* Dropdown Content with Animation */}
          <div className={`overflow-hidden transition-all duration-500 ease-in-out ${
            isDropdownOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
          }`}>
            <div className="px-4 py-6 bg-white">
              {/* Brand Section */}
              <div className={`mb-6 transform transition-all duration-500 ease-out ${
                isDropdownOpen ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
              }`} style={{ transitionDelay: isDropdownOpen ? '100ms' : '0ms' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl font-bold text-purple-600">🎤 VoiceMentorAI</span>
                </div>
                <p className="text-gray-500 text-sm leading-relaxed">
                  The ultimate AI platform for interview preparation and hiring.
                </p>
              </div>

              {/* Product Section */}
              <div className={`mb-6 transform transition-all duration-500 ease-out ${
                isDropdownOpen ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
              }`} style={{ transitionDelay: isDropdownOpen ? '200ms' : '0ms' }}>
                <h3 className="font-semibold text-gray-900 mb-3">Product</h3>
                <div className="space-y-2">
                  <Link href="/#features" className="block text-gray-600 hover:text-purple-600 transition-colors py-1 text-sm">
                    Features
                  </Link>
                  <Link href="/#pricing" className="block text-gray-600 hover:text-purple-600 transition-colors py-1 text-sm">
                    Pricing
                  </Link>
                  <Link href="/#testimonials" className="block text-gray-600 hover:text-purple-600 transition-colors py-1 text-sm">
                    Testimonials
                  </Link>
                  <Link href="/#faq" className="block text-gray-600 hover:text-purple-600 transition-colors py-1 text-sm">
                    FAQ
                  </Link>
                </div>
              </div>

              {/* Company Section */}
              <div className={`mb-6 transform transition-all duration-500 ease-out ${
                isDropdownOpen ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
              }`} style={{ transitionDelay: isDropdownOpen ? '300ms' : '0ms' }}>
                <h3 className="font-semibold text-gray-900 mb-3">Company</h3>
                <div className="space-y-2">
                  <Link href="/about" className="block text-gray-600 hover:text-purple-600 transition-colors py-1 text-sm">
                    About Us
                  </Link>
                  <Link href="/contact" className="block text-gray-600 hover:text-purple-600 transition-colors py-1 text-sm">
                    Contact
                  </Link>
                </div>
              </div>

              {/* Legal Section */}
              <div className={`mb-6 transform transition-all duration-500 ease-out ${
                isDropdownOpen ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
              }`} style={{ transitionDelay: isDropdownOpen ? '400ms' : '0ms' }}>
                <h3 className="font-semibold text-gray-900 mb-3">Legal</h3>
                <div className="space-y-2">
                  <Link href="/terms" className="block text-gray-600 hover:text-purple-600 transition-colors py-1 text-sm">
                    Terms of Service
                  </Link>
                  <Link href="/privacy" className="block text-gray-600 hover:text-purple-600 transition-colors py-1 text-sm">
                    Privacy Policy
                  </Link>
                </div>
              </div>

              {/* Social Links */}
              <div className={`mb-6 transform transition-all duration-500 ease-out ${
                isDropdownOpen ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
              }`} style={{ transitionDelay: isDropdownOpen ? '500ms' : '0ms' }}>
                <h3 className="font-semibold text-gray-900 mb-3">Connect</h3>
                <div className="flex items-center space-x-4">
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition-colors text-sm"
                    aria-label="GitHub"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href="https://twitter.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition-colors text-sm"
                    aria-label="Twitter"
                  >
                    <Twitter className="h-4 w-4" />
                    <span>Twitter</span>
                  </a>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition-colors text-sm"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </a>
                </div>
              </div>

              {/* Copyright */}
              <div className={`border-t border-gray-200 pt-4 transform transition-all duration-500 ease-out ${
                isDropdownOpen ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
              }`} style={{ transitionDelay: isDropdownOpen ? '600ms' : '0ms' }}>
                <p className="text-gray-500 text-xs text-center">
                  © 2025 VoiceMentorAI. All rights reserved.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Footer;
