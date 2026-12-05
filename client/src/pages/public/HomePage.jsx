import HeroSection from '../../components/home/HeroSection.jsx';
import AboutSection from '../../components/home/AboutSection.jsx';
import FacilitiesSection from '../../components/home/FacilitiesSection.jsx';
import TrainersSection from '../../components/home/TrainersSection.jsx';
import MembershipPreviewSection from '../../components/home/MembershipPreviewSection.jsx';
import WhyChooseSection from '../../components/home/WhyChooseSection.jsx';
import TestimonialsSection from '../../components/home/TestimonialsSection.jsx';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <FacilitiesSection />
      <TrainersSection />
      <MembershipPreviewSection />
      <WhyChooseSection />
      <TestimonialsSection />
    </>
  );
}
