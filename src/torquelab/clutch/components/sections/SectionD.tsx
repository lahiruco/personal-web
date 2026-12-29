import { getT, T } from '@/i18n/server';
import { frictionForce, totalFrictionForce } from '@/torquelab/clutch/calc';
import { num } from '@/torquelab/clutch/lib/format';
import { Callout } from '../Callout';
import { M } from '../Formula';
import { FormulaCard } from '../FormulaCard';
import { H3, LessonSection, P, TableWrap, UL } from '../LessonSection';

export function SectionD() {
  const t = getT();
  const W = 4000;
  const mu = 0.3;
  const perFace = frictionForce(mu, W);
  const total = totalFrictionForce(2, mu, W);
  return (
    <LessonSection id="limiting-friction" letter="D" title="Limiting friction force" lead="A clutch holds until the friction it needs is greater than the friction it can provide. That maximum is the limiting friction force.">
      <H3>{t('Normal force in a clutch')}</H3>
      <P>
        <T>At each friction face, the force pressing the surfaces together is the axial clamping force from the springs. The faces are perpendicular to the shaft, so the clamping force is the <strong>normal force</strong>: <M>{'F_n = W'}</M>.</T>
      </P>
      <P>
        <T>The disc is clamped <em>between</em> the flywheel and the pressure plate. The spring force passes through the pressure plate, through the disc and into the flywheel — the same force acts in series through both faces. So each face carries
        the <strong>full</strong> clamping force <M>W</M>; the force is not shared or halved between the faces.</T>
      </P>

      <H3>{t('Limiting friction force at one interface')}</H3>
      <FormulaCard
        code="D1"
        title="Limiting friction force (per interface)"
        tone="key"
        tex="F_{\text{limit}} = \mu \times F_n"
        spoken="F limit equals mu times F n"
        variables={[
          { sym: 'F_{\\text{limit}}', name: 'Maximum friction force one interface can develop before slipping', unit: '\\text{N}' },
          { sym: '\\mu', name: 'Coefficient of friction (static, for the holding limit)', unit: '—' },
          { sym: 'F_n', name: 'Normal force on the interface = clamping force W', unit: '\\text{N}' },
        ]}
        assumptions={['Coulomb friction with a constant μ over the face.', 'The full clamping force acts on the interface.']}
      >
        <p>
          <T>This is the largest tangential (sliding-direction) force one pair of surfaces can transmit. It is a <strong>force</strong>, in newtons. It is not yet a torque: friction is spread over the ring-shaped face, at different radii. Sections F
          and G turn it into a torque using the mean radius.</T>
        </p>
      </FormulaCard>

      <H3>{t('Per interface and total capacity')}</H3>
      <P>
        <T>A clutch with <M>n</M> friction interfaces can develop <M>{'\\mu W'}</M> at <em>each</em> of them. The total friction capacity, expressed as an equivalent tangential force, is therefore <M>{'n \\mu W'}</M>.</T>
      </P>
      <TableWrap>
        <thead>
          <tr>
            <th scope="col">{t('Quantity')}</th>
            <th scope="col">{t('Formula')}</th>
            <th scope="col">{t('Example: μ = 0.3, W = 4000 N, n = 2')}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{t('Limiting friction force, one interface')}</td>
            <td>
              <M>{'\\mu W'}</M>
            </td>
            <td className="cl-num">{num(perFace, 0)} N</td>
          </tr>
          <tr>
            <td>{t('Total friction capacity, all interfaces')}</td>
            <td>
              <M>{'n \\mu W'}</M>
            </td>
            <td className="cl-num">{num(total, 0)} N</td>
          </tr>
          <tr>
            <td>{t('Torque capacity (Section G)')}</td>
            <td>
              <M>{'n \\mu W R_m'}</M>
            </td>
            <td>{t('force × mean radius, in N·m')}</td>
          </tr>
        </tbody>
      </TableWrap>
      <Callout kind="mistake">
        <p>
          <T>Two wrong ideas cancel out only by luck: halving <M>W</M> because &quot;there are two faces&quot;, or using <M>{'2W'}</M> as the normal force. The correct picture is: the <strong>same</strong> force <M>W</M> on each face, and{' '}
          <M>n</M> faces each contributing <M>{'\\mu W'}</M>.</T>
        </p>
      </Callout>

      <H3>{t('Conditions for clutch slipping')}</H3>
      <P><T>The clutch holds while the friction it <em>needs</em> is less than the friction it can <em>provide</em>. In terms of torque:</T></P>
      <UL>
        <li>
          <T><M>{'T_{\\text{applied}} < T_{\\text{capacity}}'}</M> — static friction holds; no slip.</T>
        </li>
        <li>
          <T><M>{'T_{\\text{applied}} = T_{\\text{capacity}}'}</M> — at the limit; any increase causes slip.</T>
        </li>
        <li>
          <T><M>{'T_{\\text{applied}} > T_{\\text{capacity}}'}</M> — the faces slide. Friction drops to the kinetic value and the clutch slips, generating heat.</T>
        </li>
      </UL>
      <P>{t('Slip also happens in service when capacity falls: oil-contaminated or glazed facings (lower μ), weak or worn springs (lower W), a misadjusted release system that keeps the bearing pressing on the fingers (lower W), or overheating.')}</P>

      <H3>{t('Effect of increasing the clamping force')}</H3>
      <P>
        <T>Limiting friction is directly proportional to <M>W</M>: double the clamping force and the friction capacity doubles. But a stronger spring also means a heavier pedal, more load on the release bearing and its thrust surfaces, higher
        surface pressure on the facings (Section H) and more aggressive engagement. Clamping force is therefore chosen to give the required capacity with a sensible safety factor, not simply made as large as possible.</T>
      </P>
    </LessonSection>
  );
}
