import { getT, T } from '@/i18n/server';
import { meanRadiusUniformPressure, meanRadiusUniformWear } from '@/torquelab/clutch/calc';
import { num } from '@/torquelab/clutch/lib/format';
import { Callout } from '../Callout';
import { Formula, M } from '../Formula';
import { FormulaCard } from '../FormulaCard';
import { Figure, H3, LessonSection, P, TableWrap, UL } from '../LessonSection';
import { PressureFigure } from '../figures/PressureFigure';
import { TheoryExplorer } from '../explorers/Explorers';

export function SectionF() {
  const t = getT();
  const ratios = [0.4, 0.5, 0.6, 0.7, 0.8];
  const ro = 0.125;
  return (
    <LessonSection
      id="mean-radius"
      letter="F"
      title="Mean effective radius"
      lead="Friction acts all over the ring, from the inner to the outer edge. The mean effective radius is the single radius at which the total friction force would give the same torque."
    >
      <H3>{t('Why the mean radius matters')}</H3>
      <P>
        <T>Torque is force multiplied by radius. Friction at the outer edge of a facing has a long lever arm; friction at the inner edge, a short one. To use the simple equation <M>{'T = \\mu W R_m'}</M>, we need the radius <M>{'R_m'}</M> at which
        the whole friction force <M>{'\\mu W'}</M> can be imagined to act. Its value depends on how pressure is spread across the face — and that leads to two standard assumptions.</T>
      </P>

      <H3>{t('Where the formulas come from')}</H3>
      <P>
        <T>Divide the face into thin rings of radius <M>r</M> and width <M>{'dr'}</M>. Each ring has area <M>{'2\\pi r\\,dr'}</M>, carries a normal force <M>{'p \\cdot 2\\pi r\\,dr'}</M> and a friction force <M>{'\\mu p \\cdot 2\\pi r\\,dr'}</M>,
        which acts at radius <M>r</M>. Adding up all the rings:</T>
      </P>
      <div className="my-4 border border-cl-line bg-cl-raised/60 px-4 py-3 text-cl-fg">
        <Formula tex="W = \int_{R_i}^{R_o} p \, 2\pi r \, dr \qquad T = \int_{R_i}^{R_o} \mu \, p \, 2\pi r^2 \, dr \qquad R_m = \frac{T}{\mu W}" label={t('W is the integral of p times 2 pi r d r; T is the integral of mu p 2 pi r squared d r; R m equals T over mu W')} />
      </div>
      <P><T>Everything now depends on the pressure <M>p</M> at each radius.</T></P>

      <H3>{t('1. Uniform pressure theory')}</H3>
      <P>
        <T>Assume the pressure is the <strong>same at every radius</strong>: <M>{'p = W / A_f'}</M>. This fits a <strong>new</strong> clutch with flat, rigid plates and evenly distributed spring force. Doing the integrals gives:</T>
      </P>
      <FormulaCard
        code="F1"
        title="Mean radius — uniform pressure"
        tone="key"
        tex={['R_m = \\frac{2}{3} \\left[ \\frac{R_o^3 - R_i^3}{R_o^2 - R_i^2} \\right]', 'R_m = \\frac{1}{3} \\left[ \\frac{D_o^3 - D_i^3}{D_o^2 - D_i^2} \\right] \\quad \\text{(diameter form)}']}
        spoken="R m equals two thirds of R o cubed minus R i cubed over R o squared minus R i squared"
        variables={[
          { sym: 'R_m', name: 'Mean effective friction radius', unit: '\\text{m}' },
          { sym: 'R_o,\\ R_i', name: 'Outer and inner radius of the facing', unit: '\\text{m}' },
          { sym: 'D_o,\\ D_i', name: 'Outer and inner diameter of the facing', unit: '\\text{m}' },
        ]}
        assumptions={['Pressure is constant over the whole face.', 'Typically applied to a new, unworn clutch.']}
      >
        <p>
          <T>The diameter form already contains the halving: substituting <M>{'R = D/2'}</M> turns <M>{'\\tfrac{2}{3}'}</M> into <M>{'\\tfrac{1}{3}'}</M>. The result is still a <strong>radius</strong>.</T>
        </p>
      </FormulaCard>

      <H3>{t('2. Uniform wear theory')}</H3>
      <P>
        <T>Wear depends on pressure and sliding distance. Sliding speed is proportional to radius, so if pressure were uniform, the outer edge would wear faster. As it wears it stands slightly back and carries less load, shifting pressure inwards.
        After <strong>bedding-in</strong>, the face settles where wear is the same everywhere. That requires the product of pressure and radius to be constant:</T>
      </P>
      <Formula tex="p \times r = C \quad \Rightarrow \quad p(r) = \frac{C}{r}" label={t('p times r equals a constant C, so p of r equals C over r')} className="my-2 text-cl-fg" />
      <P>{t('Doing the integrals with this pressure gives a simpler result:')}</P>
      <FormulaCard
        code="F2"
        title="Mean radius — uniform wear"
        tone="key"
        tex={['R_m = \\frac{R_o + R_i}{2}', 'R_m = \\frac{D_o + D_i}{4} \\quad \\text{(diameter form)}']}
        spoken="R m equals R o plus R i over 2"
        variables={[
          { sym: 'R_m', name: 'Mean effective friction radius', unit: '\\text{m}' },
          { sym: 'R_o,\\ R_i', name: 'Outer and inner radius of the facing', unit: '\\text{m}' },
        ]}
        assumptions={['The clutch has bedded in so wear is uniform across the face (p·r constant).', 'Used for worn-in clutches and as the standard design case.']}
      >
        <p>
          <T>This is simply the arithmetic mean of the two radii. In diameter form, the average of the diameters is a diameter, so it is halved again: <M>{'(D_o + D_i)/4'}</M>.</T>
        </p>
      </FormulaCard>

      <H3>{t('Comparing the two theories')}</H3>
      <P>
        <T>Uniform pressure always gives the <strong>larger</strong> mean radius, because it puts relatively more load at the outer edge. Uniform wear puts more load at the inner edge, so it gives a smaller radius and therefore a smaller,{' '}
        <strong>more conservative</strong> torque. Most clutch designs are checked with uniform wear: a clutch spends nearly all of its life bedded in, and the lower estimate leaves a margin.</T>
      </P>
      <TableWrap caption={`Outer radius fixed at ${num(ro * 1000, 0)} mm (educational example). The theories agree closely for narrow rings.`}>
        <thead>
          <tr>
            <th scope="col">
              R<sub>i</sub> / R<sub>o</sub>
            </th>
            <th scope="col">
              R<sub>i</sub> (mm)
            </th>
            <th scope="col">
              <T>R<sub>m</sub> uniform pressure (mm)</T>
            </th>
            <th scope="col">
              <T>R<sub>m</sub> uniform wear (mm)</T>
            </th>
            <th scope="col">{t('Difference')}</th>
          </tr>
        </thead>
        <tbody>
          {ratios.map((k) => {
            const ri = k * ro;
            const p = meanRadiusUniformPressure(ro, ri);
            const w = meanRadiusUniformWear(ro, ri);
            return (
              <tr key={k}>
                <td className="cl-num">{k.toFixed(1)}</td>
                <td className="cl-num">{num(ri * 1000, 1)}</td>
                <td className="cl-num">{num(p * 1000, 2)}</td>
                <td className="cl-num">{num(w * 1000, 2)}</td>
                <td className="cl-num">+{num(((p - w) / w) * 100, 2)} %</td>
              </tr>
            );
          })}
        </tbody>
      </TableWrap>
      <Figure code="F.1" title="Local pressure across the face" caption="Reference clutch: Ro = 125 mm, Ri = 75 mm, W = 4000 N (educational example). Both distributions carry the same total force, so they have the same average pressure; the dashed lines mark the two mean radii.">
        <PressureFigure />
      </Figure>
      <TheoryExplorer />
      <UL>
        <li>
          <T><strong>Uniform pressure</strong>: new clutch; pressure constant; larger <M>{'R_m'}</M>; slightly higher predicted torque.</T>
        </li>
        <li>
          <T><strong>Uniform wear</strong>: bedded-in clutch; <M>{'p \\cdot r'}</M> constant, highest pressure at the inner edge; smaller <M>{'R_m'}</M>; conservative torque. Preferred for design.</T>
        </li>
      </UL>
      <Callout kind="mistake">
        <p>
          <T><M>{'R_m'}</M> is a radius. It must lie between <M>{'R_i'}</M> and <M>{'R_o'}</M>. If your answer is larger than the outer radius, you have almost certainly used diameters in a radius formula.</T>
        </p>
      </Callout>
    </LessonSection>
  );
}
