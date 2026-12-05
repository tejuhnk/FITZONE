import { Award, Dumbbell, RefreshCw } from 'lucide-react';
import Card from '../common/Card.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const ABOUT_PILLARS = [
  {
    icon: Dumbbell,
    title: 'Modern Equipment',
    description:
      'Train on calibrated Olympic barbells, biomechanically tuned selectorized machines, and precision-tracked cardio consoles maintained daily.',
  },
  {
    icon: Award,
    title: 'Expert Trainers',
    description:
      'Work alongside certified strength, conditioning, and mobility coaches who build structured progressions tailored to your goals.',
  },
  {
    icon: RefreshCw,
    title: 'Flexible Membership Plans',
    description:
      'Choose monthly, half-yearly, or annual access with transparent billing, instant online activation, and zero hidden lock-in fees.',
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="py-16 lg:py-24 border-b border-outline">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-12">
        <SectionHeading
          eyebrow="The FITZONE Experience"
          title="MORE THAN JUST A GYM"
          description="Designed for disciplined athletes and first-time lifters alike, FITZONE combines competition-grade training floors, certified coaching, and seamless digital membership management under one roof."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {ABOUT_PILLARS.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="h-full flex flex-col gap-4">
              <div className="w-12 h-12 rounded bg-primary-container text-primary flex items-center justify-center">
                <Icon className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-headline-sm text-on-surface">{title}</h3>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
