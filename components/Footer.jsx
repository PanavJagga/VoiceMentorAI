import React, { useState } from 'react';
import Link from 'next/link';
import { Github, Twitter, Linkedin, ChevronDown, ChevronUp } from 'lucide-react';

function Footer() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <footer className="bg-white border-t border-gray-200 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Mobile Dropdown */}
        <div className="md:hidden">
          {/* Dropdown Button */}
          <button
            onClick={toggleDropdown}
            className="w-full flex items-center justify-between bg-gray-50 hover:bg-gray-100 px-4 py-3 rounded-lg transition-colors mb-4"
          >
            <span className="font-semibold text-gray-900">About VoiceMentorAI</span>
            {isDropdownOpen ? (
              <ChevronUp className="h-5 w-5 text-gray-600" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-600" />
            )}
          </button>

          {/* Dropdown Content */}
          {isDropdownOpen && (
            <div className="bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
              {/* Brand Section */}
              <div className="px-4 py-4 border-b border-gray-100">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl font-bold text-purple-600">🎤 VoiceMentorAI</span>
                </div>
                <p className="text-gray-500 text-sm leading-relaxed">
                  The ultimate AI platform for interview preparation and hiring.
                </p>
              </div>

              {/* Links Section */}
              <div className="py-2">
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Product</div>
                <Link href="/#features" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 hover:text-purple-600 transition-colors text-sm">
                  Features
                </Link>
                <Link href="/#pricing" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 hover:text-purple-600 transition-colors text-sm">
                  Pricing
                </Link>
                <Link href="/#testimonials" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 hover:text-purple-600 transition-colors text-sm">
                  Testimonials
                </Link>
                <Link href="/#faq" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 hover:text-purple-600 transition-colors text-sm">
                  FAQ
                </Link>

                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide mt-2">Company</div>
                <Link href="/about" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 hover:text-purple-600 transition-colors text-sm">
                  About Us
                </Link>
                <Link href="/contact" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 hover:text-purple-600 transition-colors text-sm">
                  Contact
                </Link>

                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide mt-2">Legal</div>
                <Link href="/terms" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 hover:text-purple-600 transition-colors text-sm">
                  Terms of Service
                </Link>
                <Link href="/privacy" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 hover:text-purple-600 transition-colors text-sm">
                  Privacy Policy
                </Link>
              </div>

              {/* Bottom Section - Copyright and Social Links */}
              <div className="border-t border-gray-200 px-4 py-4">
                <p className="text-gray-500 text-sm mb-4 text-center">
                  © 2025 VoiceMentorAI. All rights reserved.
                </p>

                {/* Social Links */}
                <div className="flex items-center justify-center space-x-4">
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
          )}
        </div>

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
  );
}

export default Footer;
