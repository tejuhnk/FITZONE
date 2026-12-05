import Card from '../common/Card.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const TESTIMONIALS = [
  {
    initial: 'R',
    name: 'Rohan Deshmukh',
    meta: 'Annual Member • 14 Months',
    quote:
      '"The strength floor never feels cramped, even at 7 PM. Switching to the Annual plan was the best investment I made this year."',
  },
  {
    initial: 'P',
    name: 'Priya Nair',
    meta: 'Half-Yearly Member • 8 Months',
    quote:
      '"Clean locker rooms, responsive coaches, and managing my renewal online takes less than a minute. Zero hassle."',
  },
  {
    initial: 'K',
    name: 'Kabir Malhotra',
    meta: 'Monthly Member • 4 Months',
    quote:
      '"Started with zero barbell experience. The trainers corrected my form in week one and helped me build real confidence."',
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-16 lg:py-24 border-b border-outline bg-surface-container">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-12">
        <SectionHeading
          eyebrow="Member Stories"
          title="TRUSTED BY DEDICATED MEMBERS"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {TESTIMONIALS.map((item) => (
            <Card
              key={item.name}
              variant="nested"
              className="h-full flex flex-col justify-between gap-6"
            >
              <p className="font-body text-body-lg text-on-surface text-pretty">
                {item.quote}
              </p>
              <div className="flex items-center gap-3 border-t border-outline pt-4">
                <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center font-headline text-title-md shrink-0">
                  {item.initial}
                </div>
                <div>
                  <div className="font-body text-title-md text-on-surface">
                    {item.name}
                  </div>
                  <div className="font-body text-label-md text-on-surface-variant">
                    {item.meta}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
