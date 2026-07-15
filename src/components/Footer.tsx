import { Facebook, Instagram, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-aces-border-gray">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Copyright */}
          <p className="text-sm text-aces-medium-gray">
            @2026 All Rights Reserved
          </p>

          {/* Social Icons */}
          <div className="flex items-center gap-4">
            <a
              href="https://facebook.com/acesdlsl"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-aces-light-gray flex items-center justify-center text-aces-dark-gray transition-all duration-300 hover:bg-aces-green hover:text-white hover:scale-110"
              aria-label="Facebook"
            >
              <Facebook className="w-5 h-5" />
            </a>
            <a
              href="https://instagram.com/dlslaces"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-aces-light-gray flex items-center justify-center text-aces-dark-gray transition-all duration-300 hover:bg-aces-green hover:text-white hover:scale-110"
              aria-label="Instagram"
            >
              <Instagram className="w-5 h-5" />
            </a>
            <a
              href="mailto:aces@dlsl.edu.ph"
              className="w-10 h-10 rounded-full bg-aces-light-gray flex items-center justify-center text-aces-dark-gray transition-all duration-300 hover:bg-aces-green hover:text-white hover:scale-110"
              aria-label="Email"
            >
              <Mail className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
