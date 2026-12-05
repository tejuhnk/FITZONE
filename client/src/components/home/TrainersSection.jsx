import Card from '../common/Card.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const TRAINERS = [
  {
    initials: 'AR',
    name: 'Aarav Rathore',
    role: 'Head Strength Coach',
    experience: '9+ Years • CSCS Certified',
    bio: 'Specializes in barbell mechanics, powerlifting progressions, and injury-resilient strength programming.',
  },
  {
    initials: 'MK',
    name: 'Meera Kulkarni',
    role: 'Conditioning & HIIT Specialist',
    experience: '7+ Years • ACE Certified',
    bio: 'Designs high-output metabolic conditioning blocks and athletic endurance protocols for all fitness levels.',
  },
  {
    initials: 'VS',
    name: 'Vikramjit Singh',
    role: 'Hypertrophy & Mobility Coach',
    experience: '8+ Years • NASM-CPT',
    bio: 'Focuses on structured muscle development, joint stability, and sustainable body-recomposition splits.',
  },
];

export default function TrainersSection() {
  return (
    <section id="trainers" className="py-16 lg:py-24 border-b border-outline">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <SectionHeading eyebrow="Certified Coaching Team" title="MEET OUR TRAINERS" />
          <p className="font-body text-body-md text-on-surface-variant max-w-md text-pretty">
            Train with experienced coaches dedicated to technical mastery, measurable progress, and long-term consistency.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {TRAINERS.map((trainer) => (
            <Card key={trainer.name} className="h-full flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary-container text-primary border border-outline flex items-center justify-center font-headline text-title-md shrink-0">
                    {trainer.initials}
                  </div>
                  <div className="flex flex-col">
                    <h3 className="font-headline text-title-lg text-on-surface">
                      {trainer.name}
                    </h3>
                    <span className="font-body text-label-md text-primary uppercase">
                      {trainer.role}
                    </span>
                  </div>
                </div>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {trainer.bio}
                </p>
              </div>

              <div className="border-t border-outline pt-4">
                <span className="font-body text-label-md text-on-surface-variant">
                  {trainer.experience}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
