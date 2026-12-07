import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { getModule, TL_BASE } from '@/torquelab/lib/navigation';

/** The TorqueLab modules shown on the landing page, in the order someone would use them. */
const FEATURED = ['garage', 'calibration', 'simulator', 'dyno', 'diagnostics', 'learning'].map(getModule);

const STEPS = ['Understand', 'Calibrate', 'Simulate', 'Optimise'];

/* A small, made-up fuel map for the preview: injection quantity rises with load and peaks in the mid-range. */
const RPM_AXIS = [800, 1200, 1600, 2000, 2400, 2800, 3200, 3600];
const LOAD_AXIS = [100, 80, 60, 40, 20];
const FUEL_MAP = LOAD_AXIS.map((load) =>
  RPM_AXIS.map((rpm) => {
    const mid = 1 - Math.abs(rpm - 2200) / 2200;
    return Math.round(6 + (load / 100) * 42 * (0.7 + 0.3 * mid));
  }),
);
const MAX_FUEL = Math.max(...FUEL_MAP.flat());
const ACTIVE = { row: 1, col: 4 };

/** A cell's fill, from the paper up toward the cloud's highest point as the quantity rises. */
function cellFill(value: number) {
  const t = Math.round((value / MAX_FUEL) * 46);
  return `color-mix(in oklab, var(--point-hi) ${t}%, var(--color-paper-3))`;
}

function MapPreview() {
  return (
    <figure className="case__map ticks">
      <table>
        <caption className="visually-hidden">Main injection quantity in mg per stroke, by engine load and speed</caption>
        <thead>
          <tr>
            <th scope="col"><span className="visually-hidden">Load</span></th>
            {RPM_AXIS.map((rpm) => (
              <th key={rpm} scope="col">{rpm >= 1000 ? `${rpm / 1000}k` : rpm}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FUEL_MAP.map((row, r) => (
            <tr key={r}>
              <th scope="row">{LOAD_AXIS[r]}%</th>
              {row.map((value, c) => {
                const active = r === ACTIVE.row && c === ACTIVE.col;
                return (
                  <td key={c} className={active ? 'is-live' : undefined} style={{ backgroundColor: cellFill(value) }}>
                    {value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>
        <span>Main injection quantity, mg/stroke, engine speed (rpm) by load</span>
        <span>Live cell: <span className="live num">2400 rpm, 80%</span></span>
      </figcaption>
    </figure>
  );
}

export default function TorqueLabSection() {
  return (
    <section aria-labelledby="torquelab-heading" className="sec band">
      <div className="container grid12">
        <div className="head--split">
          <h2 id="torquelab-heading">Learn ECU calibration on a virtual diesel engine</h2>
          <div className="stack-md">
            <p>
              TorqueLab is a free, browser-based lab I built: edit the fuel, timing and boost maps of a simulated
              common-rail diesel, run it, put it on a dyno and track down faults, and see exactly why each change matters.
            </p>
            <ol className="process" aria-label="How TorqueLab works">
              {STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className="cols-1-8">
          <MapPreview />
        </div>

        <div className="cols-9-12 stack-lg">
          <ul className="modules">
            {FEATURED.map((m) => (
              <li key={m.id}>
                <Link href={m.href}>
                  <span className="modules__name">
                    <m.icon size={16} aria-hidden />
                    {m.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="span-all cluster spread">
          <div className="cluster">
            <Link href={TL_BASE} className="btn">Open TorqueLab</Link>
            <Link href={`${TL_BASE}/learning`} className="btn btn--line">Start with a lesson</Link>
          </div>
          <p className="note">
            <ShieldCheck size={14} aria-hidden />
            Free and runs in your browser. It&rsquo;s a simulator for learning; it never connects to or writes to a real vehicle.
          </p>
        </div>
      </div>
    </section>
  );
}
