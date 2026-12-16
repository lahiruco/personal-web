import { Metadata } from 'next';
import MyStory from '@/components/about/MyStory';
import SkillsGrid from '@/components/about/SkillsGrid';
import Timeline from '@/components/about/Timeline';
import Goals from '@/components/about/Goals';
import BusinessDetails from '@/components/about/BusinessDetails';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn more about Lahiru Kumarasinghe — Automotive Technician, UI/UX Designer, Embedded Systems builder, and Creator from Sri Lanka.',
};

export default function AboutPage() {
  return (
    <>
      <header className="container page-head">
        <h1>Automotive technician and digital creator</h1>
        <p className="lead">
          I craft digital software interfaces, build embedded microcontroller systems, and diagnose automotive electronics.
        </p>
      </header>

      <MyStory />
      <BusinessDetails />
      <SkillsGrid />
      <Timeline />
      <Goals />
    </>
  );
}
