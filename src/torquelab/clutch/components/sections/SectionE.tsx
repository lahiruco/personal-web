import { getT, T } from '@/i18n/server';
import { annularAreaFromDiameters, fromSI } from '@/torquelab/clutch/calc';
import { num, texNum } from '@/torquelab/clutch/lib/format';
import { Callout } from '../Callout';
import { M } from '../Formula';
import { FormulaCard } from '../FormulaCard';
import { Figure, H3, LessonSection, P, UL } from '../LessonSection';
import { AnnulusFigure } from '../figures/AnnulusFigure';
import { AnnulusExplorer } from '../explorers/Explorers';

export function SectionE() {
  const t = getT();
  const aM2 = annularAreaFromDiameters(0.25, 0.15);
  const aMm2 = fromSI.area(aM2, 'mm²');
  return (
    <LessonSection id="area" letter="E" title="Friction surface area" lead="A clutch facing is a ring, not a full circle. Its area sets the surface pressure, wear rate and heat load.">
      <H3>{t('Radius and diameter')}</H3>
      <UL>
        <li>
          <T>The <strong>radius</strong> <M>R</M> is measured from the centre of the disc to an edge.</T>
        </li>
        <li>
          <T>The <strong>diameter</strong> <M>D</M> is measured from edge to edge, straight through the centre: <M>{'D = 2R'}</M>.</T>
        </li>
        <li>
          <T>To convert a diameter to a radius, halve it: <M>{'R = D/2'}</M>. A disc with <M>{'D_o = 250\\ \\text{mm}'}</M> has <M>{'R_o = 125\\ \\text{mm}'}</M>.</T>
        </li>
      </UL>
      <P>
        {t('Clutch sizes are usually quoted as diameters ("a 250 mm clutch"), while the formulas were derived with radii. Most calculation errors in clutch problems come from using a diameter where a radius belongs, or halving twice.')}
      </P>

      <Figure code="E.1" title="One annular friction face" caption="The facing occupies the ring between the inner and outer radius. The centre carries the hub, splines and damper springs and has no facing material.">
        <AnnulusFigure />
      </Figure>

      <H3>{t('Why the friction surface is annular')}</H3>
      <UL>
        <li>
          <T><strong>Space for the hub.</strong> The centre of the disc holds the splined hub and torsional damper springs; there is no room for facing material.</T>
        </li>
        <li>
          <T><strong>Little torque near the centre.</strong> Torque is force × radius. Friction near the centre acts on a tiny lever arm and adds almost no torque, but it would still add area to wear and heat.</T>
        </li>
        <li>
          <T><strong>More even wear.</strong> Sliding speed is proportional to radius. A narrow ring keeps the speed difference between inner and outer edges small, so the facing wears more evenly.</T>
        </li>
      </UL>

      <H3>{t('Calculating the area of one friction face')}</H3>
      <P>
        <T>The area of a ring is the area of the outer circle minus the area of the hole: <M>{'\\pi R_o^2 - \\pi R_i^2'}</M>.</T>
      </P>
      <FormulaCard
        code="E1"
        title="Annular friction area — from radii"
        tone="key"
        tex="A_f = \pi \left(R_o^2 - R_i^2\right)"
        spoken="A f equals pi times the quantity R o squared minus R i squared"
        variables={[
          { sym: 'A_f', name: 'Friction area of one face', unit: '\\text{m}^2\\ (\\text{or mm}^2)' },
          { sym: 'R_o', name: 'Outer radius of the facing', unit: '\\text{m}\\ (\\text{or mm})' },
          { sym: 'R_i', name: 'Inner radius of the facing', unit: '\\text{m}\\ (\\text{or mm})' },
        ]}
        assumptions={['The facing is a complete flat ring. Grooves, rivet holes and segment gaps reduce the real contact area.', 'Ri < Ro.']}
      />
      <FormulaCard
        code="E2"
        title="Annular friction area — from diameters"
        tex="A_f = \frac{\pi}{4} \left(D_o^2 - D_i^2\right)"
        spoken="A f equals pi over 4 times the quantity D o squared minus D i squared"
        variables={[
          { sym: 'D_o', name: 'Outer diameter of the facing', unit: '\\text{m}\\ (\\text{or mm})' },
          { sym: 'D_i', name: 'Inner diameter of the facing', unit: '\\text{m}\\ (\\text{or mm})' },
        ]}
      >
        <p>
          <T>This is the same equation with <M>{'R = D/2'}</M> substituted: <M>{'\\pi (D/2)^2 = \\pi D^2 / 4'}</M>. Use one form or the other — never put diameters into the radius form.</T>
        </p>
      </FormulaCard>
      <Callout kind="example">
        <p>
          <T><M>{'D_o = 250\\ \\text{mm}'}</M>, <M>{'D_i = 150\\ \\text{mm}'}</M>: <M>{`A_f = \\tfrac{\\pi}{4}(250^2 - 150^2) = \\tfrac{\\pi}{4}(40\\,000) = ${texNum(aMm2, 0)}\\ \\text{mm}^2`}</M>, which is{' '}
          <M>{`${num(aM2, 5)}\\ \\text{m}^2`}</M>.</T>
        </p>
      </Callout>
      <AnnulusExplorer />
      <Callout kind="mistake" title="Area unit conversion">
        <p>
          <T>Area units convert with the <strong>square</strong> of the length factor: <M>{'1\\ \\text{mm}^2 = (10^{-3}\\ \\text{m})^2 = 10^{-6}\\ \\text{m}^2'}</M>. Dividing mm² by 1000 is wrong — divide by 1 000 000.</T>
        </p>
      </Callout>

      <H3>{t('One face or both faces?')}</H3>
      <P>
        <T>A clutch disc has a facing on each side, but each face carries the full clamping force. When calculating <strong>average pressure</strong> (Section H), use the area of <strong>one</strong> face. Notice also that area does not appear in the
        torque equation: for a given clamping force, a bigger area lowers the pressure, wear rate and temperature, but does not by itself raise the torque.</T>
      </P>
    </LessonSection>
  );
}
