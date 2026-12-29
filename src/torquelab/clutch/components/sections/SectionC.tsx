import { getT, T } from '@/i18n/server';
import { identicalSpringsForce, springForce, toSI } from '@/torquelab/clutch/calc';
import { num } from '@/torquelab/clutch/lib/format';
import { Callout } from '../Callout';
import { M } from '../Formula';
import { FormulaCard } from '../FormulaCard';
import { Figure, H3, LessonSection, P, UL } from '../LessonSection';
import { SpringFigure } from '../figures/SpringFigure';

export function SectionC() {
  const t = getT();
  const k = toSI.stiffness(30, 'N/mm');
  const x = toSI.length(8, 'mm');
  const fs = springForce(k, x);
  const ft = identicalSpringsForce(9, k, x);
  return (
    <LessonSection id="springs" letter="C" title="Total spring force" lead="The clamping force that presses the clutch together comes from springs. Their combined force is the W in every torque calculation.">
      <H3>{t('Purpose of clutch springs')}</H3>
      <P>
        <T>The springs keep the clutch <strong>engaged by default</strong>. With the pedal released they push the pressure plate towards the flywheel, clamping the disc. The driver&apos;s pedal force works <em>against</em> the springs to disengage the
        clutch.</T>
      </P>

      <H3>{t('How springs generate clamping force')}</H3>
      <P>
        <T>During assembly the springs are compressed between the clutch cover (bolted to the flywheel) and the pressure plate. A compressed spring pushes back. Because the cover cannot move, the reaction acts on the pressure plate as an axial force
        towards the flywheel — the <strong>axial clamping force</strong> <M>W</M>.</T>
      </P>

      <H3>{t('Individual spring force')}</H3>
      <FormulaCard
        code="C1"
        title="Linear spring (Hooke's law)"
        tex="F_s = k \times x"
        spoken="F s equals k times x"
        variables={[
          { sym: 'F_s', name: 'Force of one spring', unit: '\\text{N}' },
          { sym: 'k', name: 'Spring stiffness (spring rate)', unit: '\\text{N/m}\\ (\\text{or N/mm})' },
          { sym: 'x', name: 'Spring compression from its free length', unit: '\\text{m}\\ (\\text{or mm})' },
        ]}
        assumptions={['The spring is linear: force is proportional to compression.', 'The spring is within its elastic range (not coil-bound or permanently set).']}
      >
        <p>{t('The more a spring is compressed, the harder it pushes. The stiffness k tells you how many newtons of force each millimetre (or metre) of compression produces.')}</p>
      </FormulaCard>
      <Callout kind="mistake">
        <p>
          <T>Keep the units matched. <M>{'k'}</M> in N/mm times <M>x</M> in mm gives newtons directly. <M>k</M> in N/mm times <M>x</M> in m gives an answer 1000 times too small. If in doubt, convert both to SI first: <M>{'1\\ \\text{N/mm} = 1000\\ \\text{N/m}'}</M>.</T>
        </p>
      </Callout>

      <H3>{t('Multiple springs working together')}</H3>
      <P>
        <T>A coil-spring clutch has several springs (often 6 to 12) spaced evenly around the pressure plate. They all push on the same plate, side by side — they act <strong>in parallel</strong>, so their forces add.</T>
      </P>
      <FormulaCard
        code="C2"
        title="Total spring force"
        tone="key"
        tex={['F_{\\text{total}} = F_1 + F_2 + F_3 + \\dots + F_N', 'F_{\\text{total}} = N \\times k \\times x \\quad \\text{(identical springs)}']}
        spoken="F total equals the sum of all spring forces; for N identical springs, N times k times x"
        variables={[
          { sym: 'F_{\\text{total}}', name: 'Total spring force on the pressure plate', unit: '\\text{N}' },
          { sym: 'F_1 \\dots F_N', name: 'Force of each individual spring', unit: '\\text{N}' },
          { sym: 'N', name: 'Number of springs', unit: '—' },
          { sym: 'k', name: 'Stiffness of one spring', unit: '\\text{N/m}' },
          { sym: 'x', name: 'Compression of each spring', unit: '\\text{m}' },
        ]}
        assumptions={['All springs act parallel to the shaft axis on the same pressure plate.', 'For the second form, every spring has the same stiffness and the same compression.', 'Linear springs (see the diaphragm-spring note below).']}
      >
        <p>
          <T>With the clutch engaged and the pedal released, the total spring force is the axial clamping force: <M>{'W = F_{\\text{total}}'}</M>.</T>
        </p>
      </FormulaCard>
      <Callout kind="example">
        <p>
          <T>Nine identical springs, each <M>{'k = 30\\ \\text{N/mm}'}</M>, compressed <M>{'x = 8\\ \\text{mm}'}</M>: one spring gives <M>{`F_s = 30 \\times 8 = ${num(fs, 0)}\\ \\text{N}`}</M>, and all nine give{' '}
          <M>{`F_{\\text{total}} = 9 \\times ${num(fs, 0)} = ${num(ft, 0)}\\ \\text{N}`}</M>.</T>
        </p>
      </Callout>

      <H3>{t('Individual force and total force')}</H3>
      <UL>
        <li>
          <T><strong>Individual spring force</strong> <M>F_s</M> is what one spring exerts. It is used to choose and check a single spring.</T>
        </li>
        <li>
          <T><strong>Total spring force</strong> <M>{'F_{\\text{total}}'}</M> is the sum over all springs. It is the clamping force <M>W</M> that goes into the torque and pressure equations.</T>
        </li>
      </UL>

      <H3>{t('Compression, wear and the diaphragm spring')}</H3>
      <P>
        <T>As the friction facings wear thinner, the pressure plate moves closer to the flywheel and the springs <strong>extend</strong>. Their compression <M>x</M> falls, so a coil spring&apos;s force <M>{'F_s = kx'}</M> falls too — a worn coil-spring
        clutch clamps less and may start to slip.</T>
      </P>
      <P>
        <T>Almost every modern car uses a <strong>diaphragm spring</strong>: a conical steel disc (a Belleville spring) with radial fingers. Its force–deflection curve is <strong>non-linear</strong>: force rises to a peak and then falls. Designers
        set the installed position just past the peak, so wear moves the operating point towards the peak and clamping force stays almost constant. Pressing the pedal moves the spring further over the falling side of its curve, so the pedal
        becomes lighter as the clutch is released.</T>
      </P>
      <Figure code="C.1" title="Parallel coil springs and spring characteristics" caption="Normalised, illustrative curves. Both springs give the same clamping force when new; after the same facing wear the coil-spring force drops by more than a third while the diaphragm-spring force barely changes.">
        <SpringFigure />
      </Figure>
      <Callout kind="note" title="Limits of the linear equations">
        <p>
          <T><M>{'F_s = kx'}</M> and <M>{'F_{\\text{total}} = Nkx'}</M> assume linear springs. They describe coil springs well but <strong>do not</strong> describe a diaphragm spring, whose force must be read from the manufacturer&apos;s
          force–deflection curve at the installed height. In every torque calculation, what matters is the actual clamping force <M>W</M> at the operating point.</T>
        </p>
      </Callout>
    </LessonSection>
  );
}
