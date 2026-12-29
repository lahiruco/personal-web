import { getT, T } from '@/i18n/server';
import { interfacesFromStack } from '@/torquelab/clutch/calc';
import { ArrowDefs, SvgScroll } from './svg';

type Member = 'driving' | 'driven';

/** Side view of a plate stack; numbers each contact between a driving and a driven member. */
function Stack({ x, members, title }: { x: number; members: Member[]; title: string }) {
  const t = getT();
  const id = 'if';
  // Equal widths keep the numbered interface markers on either side of a disc clear of each other.
  const widths = members.map(() => 26);
  const gap = 0;
  const lefts: number[] = [];
  let cursor = x;
  widths.forEach((w) => {
    lefts.push(cursor);
    cursor += w + gap;
  });
  const top = 70;
  const driving = members.filter((m) => m === 'driving').length;
  const driven = members.length - driving;
  const n = interfacesFromStack(driving, driven);
  let k = 0;
  return (
    <g>
      <text x={x} y={36} className="fill-cl-fg" fontSize={13} fontWeight={700}>
        {t(title)}
      </text>
      {members.map((m, i) => {
        const tall = m === 'driving';
        return (
          <g key={i}>
            <rect x={lefts[i]} y={tall ? top : top + 22} width={widths[i]} height={tall ? 150 : 106} className={tall ? 'fill-cl-metal stroke-cl-line2' : 'fill-cl-facing stroke-cl-line2'} />
            {!tall && <rect x={lefts[i] + widths[i] / 2 - 1.5} y={top + 22} width={3} height={106} className="fill-cl-metal2" />}
          </g>
        );
      })}
      {members.slice(1).map((m, i) => {
        if (m === members[i]) return null; // same kind touching: not a friction interface
        k += 1;
        const xi = lefts[i + 1];
        return (
          <g key={`i${i}`}>
            <line x1={xi} x2={xi} y1={top + 22} y2={top + 128} className="stroke-cl-accent" strokeWidth={2.4} />
            <circle cx={xi} cy={top + 146} r={9} className="fill-cl-accent" />
            <text x={xi} y={top + 150} textAnchor="middle" className="fill-cl-bg" fontSize={11} fontWeight={700}>
              {k}
            </text>
          </g>
        );
      })}
      {/* Clamping force from the pressure plate side */}
      <line x1={cursor + 52} x2={cursor + 6} y1={top + 75} y2={top + 75} className="stroke-cl-accent" strokeWidth={2.2} markerEnd={`url(#${id}-accent)`} />
      <text x={cursor + 18} y={top + 66} className="fill-cl-accent" fontSize={13} fontStyle="italic" fontWeight={700}>
        W
      </text>
      <text x={x} y={top + 186} className="fill-cl-muted" fontSize={11.5}>
        <T>{driving} driving + {driven} driven − 1</T>
      </text>
      <text x={x} y={top + 204} className="fill-cl-fg" fontSize={13} fontWeight={700}>
        <T>n = {n} friction interfaces</T>
      </text>
    </g>
  );
}

export function InterfacesFigure() {
  const t = getT();
  return (
    <SvgScroll minWidth={600}>
      <svg viewBox="0 0 720 312" className="cl-svg h-auto w-full" role="img" aria-labelledby="if-t if-d">
        <title id="if-t">{t('Counting effective friction interfaces')}</title>
        <desc id="if-d">
          {t('A single-plate clutch has the flywheel and pressure plate as driving members and one disc as the driven member: two friction interfaces. A twin-plate clutch adds an intermediate driving plate and a second disc: three driving and two driven members give four interfaces.')}
        </desc>
        <ArrowDefs id="if" />
        <Stack x={40} members={['driving', 'driven', 'driving']} title="Single-plate clutch" />
        <Stack x={330} members={['driving', 'driven', 'driving', 'driven', 'driving']} title="Twin-plate clutch" />
        <g transform="translate(40 302)">
          <rect y={-10} width={12} height={12} className="fill-cl-metal stroke-cl-line2" />
          <text x={18} y={0} className="fill-cl-muted" fontSize={11}>
            {t('driving member (turns with the engine)')}
          </text>
          <rect x={290} y={-10} width={12} height={12} className="fill-cl-facing stroke-cl-line2" />
          <text x={308} y={0} className="fill-cl-muted" fontSize={11}>
            {t('driven disc with facings (turns with the gearbox)')}
          </text>
        </g>
      </svg>
    </SvgScroll>
  );
}
