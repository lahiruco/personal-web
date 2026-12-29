import { getT, T } from '@/i18n/server';
import { meanRadiusUniformWear, torqueCapacity } from '@/torquelab/clutch/calc';
import { num } from '@/torquelab/clutch/lib/format';
import { Callout } from '../Callout';
import { M } from '../Formula';
import { FormulaCard } from '../FormulaCard';
import { Figure, H3, LessonSection, OL, P, TableWrap, UL } from '../LessonSection';
import { InterfacesFigure } from '../figures/InterfacesFigure';

export function SectionG() {
  const t = getT();
  const rm = meanRadiusUniformWear(0.125, 0.075);
  const t1 = torqueCapacity(2, 0.3, 4000, rm);
  const t2 = torqueCapacity(4, 0.3, 4000, rm);
  return (
    <LessonSection
      id="torque"
      letter="G"
      title="Clutch torque capacity"
      lead="This is the central result of clutch theory: how much torque a clutch can transmit before it slips."
    >
      <H3>{t('How a friction clutch transmits torque')}</H3>
      <P>
        <T>Engine torque turns the flywheel and pressure plate. The friction disc, clamped between them, is dragged along by friction at its faces; the disc turns the gearbox input shaft through its splined hub. At one face, the friction force is
        at most <M>{'\\mu W'}</M> (Section D), and it acts — on average — at the mean radius <M>{'R_m'}</M> (Section F). Force times radius is torque:</T>
      </P>
      <FormulaCard
        code="G1"
        title="Torque capacity of one friction interface"
        tex="T = \mu \times W \times R_m"
        spoken="T equals mu times W times R m"
        variables={[
          { sym: 'T', name: 'Torque capacity of one interface', unit: '\\text{N}\\cdot\\text{m}' },
          { sym: '\\mu', name: 'Coefficient of friction', unit: '—' },
          { sym: 'W', name: 'Axial clamping force', unit: '\\text{N}' },
          { sym: 'R_m', name: 'Mean effective friction radius', unit: '\\text{m}' },
        ]}
      />
      <P>{t('Every friction interface in the clutch carries the same clamping force and contributes the same torque, so for the whole clutch:')}</P>
      <FormulaCard
        code="G2"
        title="Clutch torque capacity"
        tone="key"
        tex="T = n \times \mu \times W \times R_m"
        spoken="T equals n times mu times W times R m"
        variables={[
          { sym: 'T', name: 'Torque capacity of the clutch', unit: '\\text{N}\\cdot\\text{m}' },
          { sym: 'n', name: 'Number of effective friction interfaces', unit: '—' },
          { sym: '\\mu', name: 'Coefficient of friction', unit: '—' },
          { sym: 'W', name: 'Axial clamping force', unit: '\\text{N}' },
          { sym: 'R_m', name: 'Mean effective friction radius (uniform pressure or uniform wear)', unit: '\\text{m}' },
        ]}
        assumptions={[
          'The same clamping force W acts through every interface (no friction losses on the splines of a multi-plate pack).',
          'μ is the same at every interface.',
          'All interfaces have the same inner and outer radii.',
          'R_m comes from the uniform-pressure or uniform-wear formula; state which one you used.',
        ]}
      >
        <p>
          <T>Torque capacity is <strong>directly proportional</strong> to each of the four quantities. Double any one of them and the capacity doubles.</T>
        </p>
      </FormulaCard>
      <Callout kind="mistake" title="Units: metres, not millimetres">
        <p>
          <T>With <M>W</M> in newtons, <M>{'R_m'}</M> must be in <strong>metres</strong> to give N·m. Using millimetres gives N·mm — an answer 1000 times too large. Convert first: <M>{'100\\ \\text{mm} = 0.100\\ \\text{m}'}</M>.</T>
        </p>
      </Callout>

      <H3>{t('Determining n: friction interfaces, not plates')}</H3>
      <P>
        <T><M>n</M> counts the places where a <strong>driving</strong> surface (turning with the engine) rubs against a <strong>driven</strong> surface (turning with the gearbox). It is not the number of discs, and not the number of plates.</T>
      </P>
      <OL>
        <li>{t('List every member in the clamped stack, from the flywheel to the pressure plate.')}</li>
        <li>{t('Mark each one as driving (flywheel, intermediate plates, pressure plate) or driven (discs with facings).')}</li>
        <li><T>Count the contacts between a driving and a driven member. In a correctly alternating stack this is <M>{'n = (\\text{driving} + \\text{driven}) - 1'}</M>.</T></li>
      </OL>
      <Figure code="G.1" title="Counting friction interfaces" caption="Each numbered line is one friction interface. A twin-plate clutch doubles the interfaces of a single-plate clutch with the same disc size and spring.">
        <InterfacesFigure />
      </Figure>
      <TableWrap>
        <thead>
          <tr>
            <th scope="col">{t('Construction')}</th>
            <th scope="col">{t('Driving members')}</th>
            <th scope="col">{t('Driven discs')}</th>
            <th scope="col">n</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{t('Single-plate dry clutch')}</td>
            <td>{t('Flywheel, pressure plate (2)')}</td>
            <td>1</td>
            <td className="cl-num">2</td>
          </tr>
          <tr>
            <td>{t('Twin-plate clutch')}</td>
            <td>{t('Flywheel, intermediate plate, pressure plate (3)')}</td>
            <td>2</td>
            <td className="cl-num">4</td>
          </tr>
          <tr>
            <td>{t('Multi-plate pack, both ends driving')}</td>
            <td>{t('5 (end plates and 3 inner steel plates)')}</td>
            <td>4</td>
            <td className="cl-num">8</td>
          </tr>
        </tbody>
      </TableWrap>
      <Callout kind="note" title="Facings on one side only">
        <p>
          <T>Some multi-plate packs use plates with friction material on one side only, or end plates whose outer face does not touch a moving part. Always count the <strong>actual sliding contacts</strong> in the drawing, not the number of discs. A
          face with nothing rubbing against it is not an interface.</T>
        </p>
      </Callout>

      <H3>{t('Single-plate and multi-plate capacity')}</H3>
      <P>
        <T>Same disc (<M>{'R_m = 100\\ \\text{mm}'}</M>, uniform wear), same spring (<M>{'W = 4000\\ \\text{N}'}</M>), same facing (<M>{'\\mu = 0.3'}</M>):</T>
      </P>
      <UL>
        <li>
          <T>Single-plate, <M>{'n = 2'}</M>: <M>{`T = 2 \\times 0.3 \\times 4000 \\times 0.100 = ${num(t1, 0)}\\ \\text{N}\\cdot\\text{m}`}</M></T>
        </li>
        <li>
          <T>Twin-plate, <M>{'n = 4'}</M>: <M>{`T = 4 \\times 0.3 \\times 4000 \\times 0.100 = ${num(t2, 0)}\\ \\text{N}\\cdot\\text{m}`}</M></T>
        </li>
      </UL>

      <H3>{t('What changes the torque capacity')}</H3>
      <TableWrap>
        <thead>
          <tr>
            <th scope="col">{t('Quantity')}</th>
            <th scope="col">{t('How to increase it')}</th>
            <th scope="col">{t('What limits it')}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <T>Clamping force <M>W</M></T>
            </td>
            <td>{t('Stiffer or more compressed springs')}</td>
            <td>{t('Pedal effort, release-bearing load, surface pressure, harsh engagement')}</td>
          </tr>
          <tr>
            <td>
              <T>Friction coefficient <M>\mu</M></T>
            </td>
            <td>{t('Different facing material')}</td>
            <td>{t('Engagement smoothness, wear, fade when hot, cost')}</td>
          </tr>
          <tr>
            <td>
              <T>Mean radius <M>{'R_m'}</M></T>
            </td>
            <td>{t('Larger disc')}</td>
            <td>{t('Flywheel and bell-housing size, rotating inertia (slower gear changes), burst speed')}</td>
          </tr>
          <tr>
            <td>
              <T>Interfaces <M>n</M></T>
            </td>
            <td>{t('More discs (twin- or multi-plate)')}</td>
            <td>{t('Length, cost, drag when disengaged, heat dissipation from inner plates')}</td>
          </tr>
        </tbody>
      </TableWrap>
      <Callout kind="key">
        <p>
          <T><M>{'T = n \\mu W R_m'}</M>: four levers, each linear. When torque must rise but the disc cannot get bigger, designers add interfaces — which is why motorcycles and high-torque trucks use multi-plate and twin-plate clutches.</T>
        </p>
      </Callout>
    </LessonSection>
  );
}
