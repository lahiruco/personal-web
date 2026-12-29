import { getT, T } from '@/i18n/server';
import { requiredInterfaces } from '@/torquelab/clutch/calc';
import { num } from '@/torquelab/clutch/lib/format';
import { Callout } from '../Callout';
import { M } from '../Formula';
import { FormulaCard } from '../FormulaCard';
import { H3, LessonSection, OL, P, UL } from '../LessonSection';

export function SectionI() {
  const t = getT();
  const nEx = requiredInterfaces(500, 0.3, 4000, 0.1);
  return (
    <LessonSection
      id="design"
      letter="I"
      title="Further clutch calculations"
      lead="The torque equation can be rearranged to answer design and fault-finding questions: how much clamping force is needed, which friction material, how many plates, and is the margin enough?"
    >
      <P>
        <T>All of these come from <M>{'T = n \\mu W R_m'}</M>. Rearranging changes which quantity is unknown — not the physics or the assumptions.</T>
      </P>

      <H3>{t('1. Required clamping force')}</H3>
      <FormulaCard
        code="I1"
        title="Clamping force to transmit a torque"
        tex="W = \frac{T}{n \times \mu \times R_m}"
        spoken="W equals T over n times mu times R m"
        variables={[
          { sym: 'W', name: 'Required axial clamping force', unit: '\\text{N}' },
          { sym: 'T', name: 'Torque to be transmitted', unit: '\\text{N}\\cdot\\text{m}' },
        ]}
      >
        <p>{t('Use this to find the minimum spring force for a given torque. Including a safety factor (item 4) gives the design force.')}</p>
      </FormulaCard>

      <H3>{t('2. Required coefficient of friction')}</H3>
      <FormulaCard
        code="I2"
        title="Friction coefficient needed"
        tex="\mu = \frac{T}{n \times W \times R_m}"
        spoken="mu equals T over n times W times R m"
        variables={[{ sym: '\\mu', name: 'Minimum friction coefficient', unit: '—' }]}
      >
        <p>{t('Compare the result with the material ranges in Section B. If it is higher than any realistic material, change W, Rₘ or n instead.')}</p>
      </FormulaCard>

      <H3>{t('3. Required number of friction interfaces')}</H3>
      <FormulaCard
        code="I3"
        title="Interfaces needed"
        tex="n = \frac{T}{\mu \times W \times R_m}"
        spoken="n equals T over mu times W times R m"
        variables={[{ sym: 'n', name: 'Number of friction interfaces (round up to a whole number)', unit: '—' }]}
        assumptions={['The result is usually not a whole number. Interfaces come in whole numbers, so always round UP — rounding down leaves the clutch short of torque.', 'Then check the result is achievable: with alternating plates, each extra disc adds two interfaces.']}
      >
        <p>
          <T>Example: <M>{'T = 500\\ \\text{N}\\cdot\\text{m}'}</M>, <M>{'\\mu = 0.3'}</M>, <M>{'W = 4000\\ \\text{N}'}</M>, <M>{'R_m = 0.1\\ \\text{m}'}</M> gives <M>{`n = ${num(nEx.exact, 2)}`}</M>, so at least{' '}
          <M>{`n = ${nEx.practical}`}</M>. A stack with both ends driving has an even number of interfaces, so the practical design is 6 interfaces (3 discs).</T>
        </p>
      </FormulaCard>

      <H3>{t('4. Torque safety factor (reserve factor)')}</H3>
      <FormulaCard
        code="I4"
        title="Safety factor"
        tone="key"
        tex="SF = \frac{T_{\text{capacity}}}{T_{\text{engine}}}"
        spoken="S F equals T capacity over T engine"
        variables={[
          { sym: 'SF', name: 'Safety (reserve) factor', unit: '—' },
          { sym: 'T_{\\text{capacity}}', name: 'Clutch torque capacity', unit: '\\text{N}\\cdot\\text{m}' },
          { sym: 'T_{\\text{engine}}', name: 'Maximum engine torque', unit: '\\text{N}\\cdot\\text{m}' },
        ]}
      >
        <p>
          <T><M>{'SF > 1'}</M> means the clutch can hold full engine torque; <M>{'SF < 1'}</M> means it will slip at full torque. The margin covers loss of friction when hot or contaminated, spring force changes with wear, and torque peaks above the
          catalogue figure. Typical passenger-car values are roughly 1.2–1.6; the exact target is a manufacturer&apos;s design decision.</T>
        </p>
      </FormulaCard>

      <H3>{t('5. Spring force for a specified clutch torque')}</H3>
      <P>{t('Combine the safety factor with item 1 to size the springs:')}</P>
      <FormulaCard
        code="I5"
        title="Design clamping force and spring force"
        tex={['W_{\\text{design}} = \\frac{SF \\times T_{\\text{engine}}}{n \\times \\mu \\times R_m}', 'F_s = \\frac{W_{\\text{design}}}{N}, \\qquad x = \\frac{F_s}{k}']}
        spoken="W design equals S F times T engine over n mu R m; each of N springs carries W over N; compression is F s over k"
        variables={[
          { sym: 'W_{\\text{design}}', name: 'Design clamping force', unit: '\\text{N}' },
          { sym: 'N', name: 'Number of identical springs', unit: '—' },
          { sym: 'F_s', name: 'Force required from each spring', unit: '\\text{N}' },
          { sym: 'x', name: 'Compression needed in each spring', unit: '\\text{m}' },
        ]}
        assumptions={[
          'Use the uniform-wear mean radius and a conservative μ for the design case.',
          'The springs are linear and share the load equally (coil springs). For a diaphragm spring, choose a spring whose curve gives W_design at its installed height.',
          'No release-bearing preload is pressing on the spring fingers.',
        ]}
      />

      <H3>{t('6. Clutch slipping condition')}</H3>
      <OL>
        <li><T>Calculate the capacity <M>{'T_{\\text{capacity}} = n \\mu W R_m'}</M> with realistic, possibly reduced, values of μ and W.</T></li>
        <li>{t('Compare it with the torque the clutch must carry — normally the maximum engine torque.')}</li>
        <li>
          <T><M>{'T_{\\text{engine}} < T_{\\text{capacity}}'}</M>: holds. <M>{'T_{\\text{engine}} \\geq T_{\\text{capacity}}'}</M>: slips (or is on the point of slipping).</T>
        </li>
      </OL>
      <P>
        <T>This is how a technician reasons about a slipping clutch: if μ has dropped from 0.30 to 0.20 because of oil contamination, capacity falls by a third, and a clutch with a safety factor of 1.3 becomes <M>{'1.3 \\times 0.20/0.30 \\approx 0.87'}</M>{' '}
        — it will slip at full torque.</T>
      </P>

      <H3>{t('7. Advanced: frictional power and heat during slipping')}</H3>
      <P>
        <T>While the clutch slips, the engine side turns at <M>{'\\omega_e'}</M> and the gearbox side at <M>{'\\omega_g'}</M>. The friction torque does work against the speed difference, and that work becomes heat in the facings, flywheel and
        pressure plate.</T>
      </P>
      <FormulaCard
        code="I7"
        title="Slip power"
        tex={['P = T \\times \\Delta\\omega, \\qquad \\Delta\\omega = \\omega_e - \\omega_g', '\\omega = \\frac{2\\pi N}{60}']}
        spoken="P equals T times delta omega, where delta omega is the engine speed minus the gearbox speed, in radians per second"
        variables={[
          { sym: 'P', name: 'Rate of heat generation at the friction faces', unit: '\\text{W}' },
          { sym: 'T', name: 'Torque transmitted while slipping', unit: '\\text{N}\\cdot\\text{m}' },
          { sym: '\\Delta\\omega', name: 'Slip speed (speed difference across the clutch)', unit: '\\text{rad/s}' },
          { sym: 'N', name: 'Shaft speed', unit: '\\text{rev/min}' },
        ]}
        assumptions={[
          'Use the speed difference, not the engine speed: a fully engaged clutch has Δω = 0 and generates no heat.',
          'Speeds must be in rad/s: multiply rev/min by 2π/60.',
          'If the slip speed falls steadily to zero over a time t at constant torque, the heat is E = T·Δω·t / 2.',
        ]}
      >
        <p>
          {t('Higher torque and larger speed difference both increase heating — which is why slipping the clutch at high engine speed, or holding a car on a hill with the clutch, wears facings so quickly.')}
        </p>
      </FormulaCard>
      <Callout kind="note" title="Not a thermal design model">
        <p>
          <T><M>{'P = T\\,\\Delta\\omega'}</M> tells you how fast heat is produced, not how hot the clutch gets. Temperature also depends on the mass and heat capacity of the plates, how the heat splits between flywheel and pressure plate, cooling
          between engagements and the time history of the slip. Clutch thermal design needs those as well.</T>
        </p>
      </Callout>

      <H3>{t('Summary of the equations')}</H3>
      <UL>
        <li>
          <T>Friction: <M>{'F = \\mu F_n'}</M></T>
        </li>
        <li>
          <T>Springs: <M>{'F_s = kx'}</M>, <M>{'F_{\\text{total}} = Nkx'}</M></T>
        </li>
        <li>
          <T>Area: <M>{'A_f = \\pi (R_o^2 - R_i^2)'}</M></T>
        </li>
        <li>
          <T>Mean radius: <M>{'R_m = \\tfrac{2}{3}\\tfrac{R_o^3 - R_i^3}{R_o^2 - R_i^2}'}</M> (pressure) or <M>{'R_m = \\tfrac{R_o + R_i}{2}'}</M> (wear)</T>
        </li>
        <li>
          <T>Torque: <M>{'T = n \\mu W R_m'}</M></T>
        </li>
        <li>
          <T>Pressure: <M>{'p = W / A_f'}</M></T>
        </li>
        <li>
          <T>Safety factor: <M>{'SF = T_{\\text{capacity}} / T_{\\text{engine}}'}</M></T>
        </li>
        <li>
          <T>Slip power: <M>{'P = T\\,\\Delta\\omega'}</M></T>
        </li>
      </UL>
    </LessonSection>
  );
}
