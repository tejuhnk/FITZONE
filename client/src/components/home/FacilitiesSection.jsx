import Card from '../common/Card.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const FACILITIES = [
  {
    title: 'Strength Training',
    description: 'Power racks, competition benches, and dumbbells up to 60 kg.',
    image: '/images/facility-strength.jpg',
    alt: 'Strength Training zone with Olympic racks',
  },
  {
    title: 'Cardio Zone',
    description: 'Curved sprint treadmills, Concept2 rowers, and assault bikes.',
    image: '/images/facility-cardio.jpg',
    alt: 'Cardio Zone with curved treadmills and air bikes',
  },
  {
    title: 'Personal Training',
    description: 'One-on-one form coaching, body composition tracking, and custom splits.',
    image: '/images/facility-pt.jpg',
    alt: 'Personal Training coach guiding an athlete',
  },
  {
    title: 'Functional Fitness',
    description: '30-meter sled turf, kettlebells, plyo boxes, and battle ropes.',
    image: '/images/facility-functional.jpg',
    alt: 'Functional Fitness turf track and battle ropes',
  },
];

export default function FacilitiesSection() {
  return (
    <section className="py-16 lg:py-24 border-b border-outline bg-surface-container">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <SectionHeading eyebrow="Dedicated Training Zones" title="OUR FACILITIES" />
          <p className="font-body text-body-md text-on-surface-variant max-w-md text-pretty">
            Four purpose-built training zones engineered for strength, endurance, athletic conditioning, and guided coaching.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {FACILITIES.map((facility) => (
            <Card
              key={facility.title}
              variant="nested"
              padding="none"
              className="h-full overflow-hidden flex flex-col group"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={facility.image}
                  alt={facility.alt}
                  className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex flex-col gap-2 flex-1">
                <h3 className="font-headline text-title-lg text-on-surface">
                  {facility.title}
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  {facility.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
