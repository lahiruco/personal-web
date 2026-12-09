import { frictionForce } from '@/torquelab/clutch/calc';
import { num } from '@/torquelab/clutch/lib/format';
import { Callout } from '../Callout';
import { M } from '../Formula';
import { FormulaCard } from '../FormulaCard';
import { Figure, H3, LessonSection, P, TableWrap, UL } from '../LessonSection';
import { FrictionFigure } from '../figures/FrictionFigure';
import { FrictionExplorer } from '../explorers/Explorers';

export function SectionB() {
  const exF = frictionForce(0.35, 2500);
  return (
    <LessonSection
      id="friction"
      letter="B"
      title="Coefficient of friction (μ)"
      lead="Every clutch calculation starts with one number that describes how strongly two surfaces grip: the coefficient of friction."
    >
      <H3>Definition</H3>
      <P>
        When two surfaces are pressed together, a force is needed to slide one over the other. That resisting force is <strong>friction</strong>. Experiments show that, for a given pair of materials, the friction force is close to proportional
        to the force pressing the surfaces together — the <strong>normal force</strong> <M>F_n</M>. The ratio of the two is the <strong>coefficient of friction</strong>, <M>\mu</M> (Greek letter mu).
      </P>
      <FormulaCard
        code="B1"
        title="Friction force"
        tone="key"
        tex="F = \mu \times F_n"
        spoken="F equals mu times F n"
        variables={[
          { sym: 'F', name: 'Friction force, acting along the contact surface', unit: '\\text{N}' },
          { sym: '\\mu', name: 'Coefficient of friction', unit: '—' },
          { sym: 'F_n', name: 'Normal force, perpendicular to the contact surface', unit: '\\text{N}' },
        ]}
        assumptions={[
          <>Dry (Coulomb) friction: <M>\mu</M> is treated as constant for the material pair.</>,
          'Friction does not depend on the apparent contact area (to a first approximation).',
          'Both forces are in newtons. Mass in kilograms is not a force: multiply by g = 9.81 m/s² first if a load is given as a mass.',
        ]}
      >
        <p>
          The friction force equals the coefficient of friction multiplied by the force pressing the surfaces together. Because <M>\mu</M> is a ratio of two forces, it has <strong>no unit</strong>. Rearranged, <M>{'\\mu = F / F_n'}</M>.
        </p>
      </FormulaCard>

      <Callout kind="example">
        <p>
          A friction facing with <M>\mu = 0.35</M> is pressed onto a steel face with <M>{'F_n = 2500\\ \\text{N}'}</M>. The friction force it can develop is <M>{`F = 0.35 \\times 2500 = ${num(exF, 0)}\\ \\text{N}`}</M>. The full step-by-step
          method appears in the worked examples later in the lesson.
        </p>
      </Callout>

      <FrictionExplorer />

      <H3>Static and kinetic friction</H3>
      <UL>
        <li>
          <strong>Static friction</strong> acts while the surfaces do <em>not</em> slide relative to each other. It adjusts itself to match the applied force — up to a maximum. Its coefficient is <M>\mu_s</M>.
        </li>
        <li>
          <strong>Kinetic (sliding) friction</strong> acts once the surfaces slide. It is roughly constant, and usually a little lower than the static maximum: <M>{'\\mu_k < \\mu_s'}</M>.
        </li>
      </UL>
      <P>
        In a clutch, a fully <strong>engaged</strong> clutch is a static-friction problem: the faces are locked together. A <strong>slipping</strong> clutch, during take-off or when overloaded, is a kinetic-friction problem.
      </P>

      <H3>Limiting friction</H3>
      <P>
        The maximum value static friction can reach is the <strong>limiting friction</strong>, <M>{'F_{\\text{limit}} = \\mu_s F_n'}</M>. Below it, friction exactly balances the applied force and nothing moves. The moment the applied force exceeds
        it, sliding begins. Section D applies this idea to a clutch.
      </P>

      <Figure code="B.1" title="Friction force against applied force" caption="Illustrative values: μs = 0.40, μk = 0.32. Friction follows the applied force (green) until it reaches the limit μs·Fn; then the surfaces slide and friction drops to μk·Fn (amber).">
        <FrictionFigure />
      </Figure>

      <H3>Factors affecting the friction coefficient</H3>
      <UL>
        <li>
          <strong>Material pair</strong>: facing material against cast iron or steel.
        </li>
        <li>
          <strong>Temperature</strong>: most organic facings lose friction when very hot (&quot;fade&quot;); a slipping clutch can heat its faces by hundreds of degrees.
        </li>
        <li>
          <strong>Contamination</strong>: oil or grease on a dry clutch lowers <M>\mu</M> sharply and causes slip and judder.
        </li>
        <li>
          <strong>Surface condition</strong>: glazing (a hard, polished layer from overheating) lowers <M>\mu</M>; a new clutch needs bedding-in before reaching its design value.
        </li>
        <li>
          <strong>Sliding speed and contact pressure</strong>: <M>\mu</M> varies somewhat with both; designers use a conservative value.
        </li>
        <li>
          <strong>Lubrication</strong>: a wet clutch runs in oil and has a much lower coefficient.
        </li>
      </UL>

      <H3>Clutch friction materials</H3>
      <TableWrap caption="Typical ranges for teaching. Design values must come from the material manufacturer.">
        <thead>
          <tr>
            <th scope="col">Material</th>
            <th scope="col">Condition</th>
            <th scope="col">Typical μ</th>
            <th scope="col">Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Organic (resin-bonded fibres, woven or moulded)</td>
            <td>Dry</td>
            <td className="cl-num">0.25 – 0.45</td>
            <td>Standard car facings; smooth engagement; fades when overheated.</td>
          </tr>
          <tr>
            <td>Ceramic / cerametallic (sintered)</td>
            <td>Dry</td>
            <td className="cl-num">0.35 – 0.50</td>
            <td>High heat resistance; sharp engagement; performance and heavy duty.</td>
          </tr>
          <tr>
            <td>Sintered bronze or iron</td>
            <td>Dry</td>
            <td className="cl-num">0.30 – 0.40</td>
            <td>Durable, tolerates high temperature.</td>
          </tr>
          <tr>
            <td>Aramid (Kevlar) composite</td>
            <td>Dry</td>
            <td className="cl-num">0.30 – 0.40</td>
            <td>Long life, smooth engagement.</td>
          </tr>
          <tr>
            <td>Paper-based</td>
            <td>Wet (in oil)</td>
            <td className="cl-num">0.10 – 0.15</td>
            <td>Automatic transmissions, wet dual-clutch transmissions.</td>
          </tr>
          <tr>
            <td>Sintered metal</td>
            <td>Wet (in oil)</td>
            <td className="cl-num">0.06 – 0.10</td>
            <td>Motorcycle and heavy-duty wet clutches.</td>
          </tr>
        </tbody>
      </TableWrap>
    </LessonSection>
  );
}
