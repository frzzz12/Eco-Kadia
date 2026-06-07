import Header from '../components/Header';
import Hero from '../components/Hero';
import Statistics from '../components/Statistics';
import HowItWorks from '../components/HowItWorks';
import OurImpact from '../components/OurImpact';
import WasteCategories from '../components/WasteCategories';
import Testimonials from '../components/Testimonials';
import CallToAction from '../components/CallToAction';
import MapLocation from '../components/MapLocation';
import Footer from '../components/Footer';

const Landing = () => {
  return (
    <>
      <Header />
      <main className="flex-grow">
        <Hero />
        <Statistics />
        <HowItWorks />
        <OurImpact />
        <WasteCategories />
        <Testimonials />
        <CallToAction />
        <MapLocation />
      </main>
      <Footer />
    </>
  );
};

export default Landing;
