import { getT, T } from '@/i18n/server';
import { LessonSection, P, UL } from '../LessonSection';
import { ClutchModel } from '../model/ClutchModel';

export function SectionModel() {
  const t = getT();
  return (
    <LessonSection
      id="model"
      letter="J"
      title="Interactive clutch model"
      lead="A working single-plate clutch in two views. Change its size, spring force and friction, release the pedal, and watch the forces and torque respond."
    >
      <UL>
        <li>
          <T><strong>Side view</strong>: the section from Section A. Disengage the clutch and watch the release bearing push the diaphragm-spring fingers, the spring lever the pressure plate back, and gaps open at both friction interfaces.</T>
        </li>
        <li>
          <T><strong>Face view</strong>: the disc as seen from the gearbox. The amber dot marks the flywheel, the white dot the disc. Engaged, they turn together; slipping, the disc falls behind; disengaged, it stops.</T>
        </li>
        <li>
          <T><strong>Arrows</strong>: blue <em>W</em> is the axial clamping force; amber <em>F</em> is the friction force on the disc, which acts along the faces in the direction of rotation — so in the side view it points out of the page (⊙) at the top and
          into it (⊗) at the bottom.</T>
        </li>
      </UL>
      <P>{t('Click any part, or press Tab to move between them, to read what it does and where it appears in the calculations.')}</P>
      <div className="mt-5">
        <ClutchModel />
      </div>
    </LessonSection>
  );
}
