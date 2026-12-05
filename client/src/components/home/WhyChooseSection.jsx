import { LayoutDashboard, ShieldCheck, SlidersHorizontal, Users } from 'lucide-react';
import Card from '../common/Card.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const REASONS = [
  {
    icon: ShieldCheck,
    title: 'Professional Equipment',
    description: 'Commercial-grade racks, platforms, and machines inspected weekly.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Flexible Memberships',
    description: '1-month, 6-month, and 12-month tiers tailored to your commitment.',
  },
  {
    icon: Users,
    title: 'Supportive Fitness Environment',
    description: 'Focused, welcoming community where beginners and athletes thrive together.',
  },
  {
    icon: LayoutDashboard,
    title: 'Convenient Membership Management',
    description: 'Track days remaining, view receipts, and renew online in seconds.',
  },
];

export default function WhyChooseSection() {
  return (
    <section className="py-16 lg:py-24 border-b border-outline">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-4">
          <SectionHeading
            eyebrow="Built For Results"
            title="WHY CHOOSE FITZONE"
            description="Every detail—from floor layout to online renewals—is designed to remove friction so you can focus on progressive training."
          />
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {REASONS.map(({ icon: Icon, title, description }) => (
            <Card key={title} padding="md" className="flex flex-col gap-3">
              <Icon className="w-6 h-6 text-primary" aria-hidden="true" />
              <h3 className="font-headline text-title-md text-on-surface">{title}</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                {description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
