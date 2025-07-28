import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Provider from "../app/provider"; // adjust this path if needed
import { Toaster } from "sonner";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "VoiceMentorAI",
  description: "Master your interviews with AI-powered voice training. Get real-time feedback, practice with tailored questions, and land your dream job.",
  keywords: "AI interview training, interview practice, voice training, job interview preparation, AI feedback, interview skills",
  authors: [{ name: "VoiceMentorAI Team" }],
  creator: "VoiceMentorAI",
  publisher: "VoiceMentorAI",
  robots: "index, follow",
  openGraph: {
    title: "VoiceMentorAI",
    description: "Master your interviews with AI-powered voice training. Get real-time feedback, practice with tailored questions, and land your dream job.",
    type: "website",
    locale: "en_US",
    siteName: "VoiceMentorAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "VoiceMentorAI",
    description: "Master your interviews with AI-powered voice training. Get real-time feedback, practice with tailored questions, and land your dream job.",
  },
  icons: {
    icon: [
      {
        url: '/favicon.svg',
        type: 'image/svg+xml',
      },
      {
        url: '/favicon.ico',
        sizes: '32x32',
      },
    ],
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="shortcut icon" href="/favicon.svg" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
        <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
        <style dangerouslySetInnerHTML={{
          __html: `
            /* Fix for Razorpay mobile input issues */
            @media (max-width: 768px) {
              .razorpay-checkout-frame {
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                width: 100% !important;
                height: 100% !important;
                z-index: 999999 !important;
              }

              /* Ensure inputs are touchable */
              .razorpay-checkout-frame input,
              .razorpay-checkout-frame select,
              .razorpay-checkout-frame button {
                -webkit-appearance: none !important;
                -webkit-user-select: text !important;
                user-select: text !important;
                touch-action: manipulation !important;
                pointer-events: auto !important;
              }

              /* Fix for iOS Safari input zoom */
              .razorpay-checkout-frame input[type="text"],
              .razorpay-checkout-frame input[type="email"],
              .razorpay-checkout-frame input[type="tel"],
              .razorpay-checkout-frame input[type="number"] {
                font-size: 16px !important;
                transform: translateZ(0) !important;
              }
            }
          `
        }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased full-viewport bg-white`}>
        <Provider>
          <div className="full-viewport bg-white">
            <div className="pb-0 md:pb-0">
              {children}
            </div>
          </div>
          <Toaster/>
        </Provider>
      </body>
    </html>
  );
}
