import Link from 'next/link';
import PointCloud from '@/components/home/hero/PointCloud';

const FIRST_NAME = 'Lahiru';
const LAST_NAME = 'Kumarasinghe';

/** Ledge hero: the car as a turning point cloud above, the name resting at its base. */
export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container hero__field">
        <PointCloud label="A Porsche 911 GT3 RS drawn as a cloud of points, turning slowly while a sweep passes along it" />
      </div>

      <div className="container hero__base">
        <div className="hero__text">
          <h1 id="hero-heading">
            {FIRST_NAME} {LAST_NAME}
          </h1>
          <p className="lead">
            Automotive technician and UI/UX designer, building where machines meet software.
          </p>
          <div className="cluster">
            <Link href="/projects" id="hero-cta-projects" className="btn">
              View projects
            </Link>
            <Link href="/contact" id="hero-cta-contact" className="btn btn--line">
              Contact me
            </Link>
          </div>
        </div>
        <p className="meta hero__side">
          A 911 GT3 RS as about 20,000 points, turning once every seventy seconds. Based in Sri Lanka.
        </p>
      </div>
    </section>
  );
}
