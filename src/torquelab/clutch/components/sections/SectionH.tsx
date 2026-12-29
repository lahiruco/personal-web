import { getT, T } from '@/i18n/server';
import { annularArea, averagePressure, fromSI, uniformWearMaxPressure } from '@/torquelab/clutch/calc';
import { num } from '@/torquelab/clutch/lib/format';
import { Callout } from '../Callout';
import { M } from '../Formula';
import { FormulaCard } from '../FormulaCard';
import { H3, LessonSection, P, UL } from '../LessonSection';

export function SectionH() {
  const t = getT();
  const ro = 0.125;
  const ri = 0.075;
  const W = 4000;
  const pAvg = fromSI.pressure(averagePressure(W, annularArea(ro, ri)), 'N/mm²');
  const pMax = fromSI.pressure(uniformWearMaxPressure(W, ro, ri), 'N/mm²');
  return (
    <LessonSection id="pressure" letter="H" title="Clutch surface pressure" lead="The clamping force is spread over the friction face. How hard it presses on each square millimetre decides how fast the facing wears and how hot it gets.">
      <H3>{t('Contact pressure and clamping force')}</H3>
      <P>
        <T><strong>Clamping force</strong> <M>W</M> is the total axial force, in newtons. <strong>Contact pressure</strong> <M>p</M> is force per unit area, in pascals (N/m²) or N/mm². The same force spread over a larger area gives a lower pressure.</T>
      </P>
      <FormulaCard
        code="H1"
        title="Average surface pressure"
        tone="key"
        tex="p = \frac{W}{A_f}"
        spoken="p equals W over A f"
        variables={[
          { sym: 'p', name: 'Average contact pressure on the face', unit: '\\text{Pa}\\ (\\text{or N/mm}^2)' },
          { sym: 'W', name: 'Axial clamping force', unit: '\\text{N}' },
          { sym: 'A_f', name: 'Annular friction area of ONE face', unit: '\\text{m}^2\\ (\\text{or mm}^2)' },
        ]}
        assumptions={['W acts on the full annular area of one face.', 'Gives the average over the face, whatever the actual distribution.']}
      >
        <p>
          <T>Use the area of <strong>one</strong> face, because each face carries the full clamping force (Section D). Using the area of both faces would halve the answer and hide a pressure that is twice as high as you think.</T>
        </p>
      </FormulaCard>
      <Callout kind="mistake" title="Pressure units">
        <p>
          <T>N ÷ m² = Pa. N ÷ mm² = N/mm² = MPa. Since <M>{'1\\ \\text{m}^2 = 10^6\\ \\text{mm}^2'}</M>, <M>{'1\\ \\text{N/mm}^2 = 10^6\\ \\text{Pa} = 1\\ \\text{MPa}'}</M>. Keep force and area units matched: newtons with m² for Pa, newtons with mm² for N/mm².</T>
        </p>
      </Callout>
      <Callout kind="example">
        <p>
          <T>Reference clutch, <M>{'W = 4000\\ \\text{N}'}</M>, <M>{'A_f = 31\\,416\\ \\text{mm}^2'}</M>: <M>{`p = 4000 / 31\\,416 = ${num(pAvg, 3)}\\ \\text{N/mm}^2`}</M> — about {num(pAvg * 1000, 0)} kPa.</T>
        </p>
      </Callout>

      <H3>{t('Area and pressure')}</H3>
      <P>
        {t('Pressure is inversely proportional to area. For the same clamping force, a facing with twice the area runs at half the pressure. That is why a clutch with a large clamping force needs generous facings, even though area does not appear in the torque equation.')}
      </P>

      <H3>{t('When surface pressure is too high')}</H3>
      <UL>
        <li>{t('Rapid facing wear and shorter clutch life.')}</li>
        <li>{t('Higher local temperatures: hot spots, glazing, fade (loss of μ) and, in severe cases, cracked or warped plates.')}</li>
        <li>{t('Crushing or breaking up of the facing material and loosening of rivets.')}</li>
        <li>{t('Judder during engagement.')}</li>
      </UL>
      <P>
        {t('Friction-material manufacturers publish a permissible pressure for each material. For organic dry car facings the average pressure is typically of the order of a few tenths of a N/mm² at most; always check the actual material limit.')}
      </P>

      <H3>{t('Wear and surface pressure')}</H3>
      <P>
        <T>Wear depends on how hard the surfaces are pressed together and how far they slide against each other. A simple and widely used model is that wear rate is proportional to <M>{'p \\times v'}</M>, where <M>v</M> is the sliding speed.
        Since <M>{'v = \\omega r'}</M> grows with radius, a face under uniform pressure wears fastest at its outer edge — the reason a bedded-in face moves towards uniform wear.</T>
      </P>

      <H3>{t('Average pressure and local pressure')}</H3>
      <P>
        <T><strong>Average pressure</strong> <M>{'W / A_f'}</M> is a single number for the face. <strong>Local pressure</strong> <M>{'p(r)'}</M> is the pressure at a particular radius. They are only equal everywhere under uniform pressure.</T>
      </P>
      <FormulaCard
        code="H2"
        title="Local pressure under each theory"
        tex={['\\text{Uniform pressure:}\\quad p(r) = \\frac{W}{\\pi\\left(R_o^2 - R_i^2\\right)} = \\text{constant}', '\\text{Uniform wear:}\\quad p(r) = \\frac{W}{2\\pi r \\left(R_o - R_i\\right)}, \\qquad p_{\\max} = \\frac{W}{2\\pi R_i \\left(R_o - R_i\\right)}']}
        spoken="Uniform pressure: p is constant, equal to W over the face area. Uniform wear: p of r equals W over 2 pi r times R o minus R i, highest at the inner radius."
        variables={[
          { sym: 'p(r)', name: 'Local pressure at radius r', unit: '\\text{Pa}' },
          { sym: 'r', name: 'Radius on the face, between Ri and Ro', unit: '\\text{m}' },
          { sym: 'p_{\\max}', name: 'Highest local pressure (uniform wear, at Ri)', unit: '\\text{Pa}' },
        ]}
      >
        <p>
          <T>The uniform-wear result comes from <M>{'p \\cdot r = C'}</M> and <M>{'W = \\int_{R_i}^{R_o} \\tfrac{C}{r}\\,2\\pi r\\,dr = 2\\pi C (R_o - R_i)'}</M>. Both distributions carry the same total force, so they have the same average pressure.
          For the reference clutch the uniform-wear peak at the inner edge is <M>{`${num(pMax, 3)}\\ \\text{N/mm}^2`}</M>, about {num((pMax / pAvg - 1) * 100, 0)} % above the average — so the inner edge is where the pressure limit is checked
          (see figure F.1).</T>
        </p>
      </FormulaCard>
    </LessonSection>
  );
}
