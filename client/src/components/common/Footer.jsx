import { Link } from 'react-router-dom';
import { Camera, Globe, PlayCircle } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';

export default function Footer() {
  return (
    <footer id="contact" className="bg-surface-container border-t border-outline">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="flex flex-col gap-4">
          <BrandLogo size="sm" showTagline={false} />
          <p className="font-body text-body-md text-on-surface-variant">
            TRAIN HARD. STAY STRONG. Modern strength, conditioning, and personal training club.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-body text-label-md text-on-surface uppercase">Navigation</h3>
          <Link
            to="/#top"
            className="font-body text-body-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            Home
          </Link>
          <Link
            to="/#about"
            className="font-body text-body-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            About
          </Link>
          <Link
            to="/plans"
            className="font-body text-body-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            Membership Plans
          </Link>
          <Link
            to="/#contact"
            className="font-body text-body-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            Contact
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-body text-label-md text-on-surface uppercase">Contact</h3>
          <p className="font-body text-body-md text-on-surface-variant">
            Level 2, Apex Trade Tower, MG Road
          </p>
          <p className="font-body text-body-md text-on-surface-variant">+91 98765 43210</p>
          <p className="font-body text-body-md text-on-surface-variant">
            support@fitzoneclub.in
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="font-body text-label-md text-on-surface uppercase">Follow Us</h3>
          <div className="flex items-center gap-3">
            <a
              href="#contact"
              aria-label="Instagram"
              className="w-10 h-10 rounded bg-surface border border-outline hover:border-primary flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors duration-state-change"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              aria-label="YouTube"
              className="w-10 h-10 rounded bg-surface border border-outline hover:border-primary flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors duration-state-change"
            >
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              aria-label="Website"
              className="w-10 h-10 rounded bg-surface border border-outline hover:border-primary flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors duration-state-change"
            >
              <Globe className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-outline">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-label-md text-on-surface-variant">
            © 2026 FITZONE Fitness Club. All rights reserved.
          </p>
          <p className="font-body text-label-md text-on-surface-variant">
            Open Daily: 5:30 AM – 11:00 PM
          </p>
        </div>
      </div>
    </footer>
  );
}
