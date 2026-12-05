import { ArrowRight, Award, CalendarCheck, Dumbbell } from 'lucide-react';
import Button from '../common/Button.jsx';

const HERO_HIGHLIGHTS = [
  { icon: Dumbbell, label: 'Modern Equipment' },
  { icon: Award, label: 'Expert Trainers' },
  { icon: CalendarCheck, label: 'Flexible Memberships' },
];

export default function HeroSection() {
  return (
    <section className="relative border-b border-outline overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="/images/hero-gym.jpg"
          alt="Modern FITZONE gym floor with athletes and strength equipment"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/90 to-surface/40" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-20 lg:py-28">
        <div className="max-w-2xl flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-surface-container border border-outline">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="font-body text-label-md text-on-surface uppercase">
              TRAIN HARD. STAY STRONG.
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface uppercase text-balance">
            BUILD YOUR STRONGEST SELF
          </h1>

          <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
            Your fitness journey starts here. Train smarter, get stronger and become the best version of yourself.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button variant="primary" to="/register">
              <span>Join FITZONE</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" to="/plans">
              Explore Membership
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t border-outline mt-4">
            {HERO_HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <Icon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                <span className="font-body text-title-md text-on-surface">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
