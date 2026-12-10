import { Callout } from '../Callout';
import { M } from '../Formula';
import { FormulaCard } from '../FormulaCard';
import { Figure, H3, LessonSection, OL, P, TableWrap, UL } from '../LessonSection';
import { ClutchSectionFigure } from '../figures/ClutchSectionFigure';

export function SectionA() {
  return (
    <LessonSection
      id="introduction"
      letter="A"
      title="Introduction to the clutch"
      lead="A clutch lets the driver connect and disconnect a running engine from the rest of the drivetrain — smoothly, and while both sides are turning."
    >
      <H3>What is a clutch?</H3>
      <P>
        A <strong>clutch</strong> is a coupling between two rotating shafts that can be engaged and disengaged. In a manual-transmission vehicle it sits between the engine&apos;s <strong>flywheel</strong> and the gearbox <strong>input shaft</strong>. The
        common automotive type is the <strong>friction clutch</strong>: it transmits torque through friction between surfaces that are pressed together by springs.
      </P>

      <H3>Why is a clutch necessary?</H3>
      <UL>
        <li>
          <strong>Starting from rest.</strong> An internal-combustion engine cannot produce useful torque at zero speed; it must keep turning at idle or above. The clutch lets the engine run while the vehicle is stationary, then lets the two speeds
          come together gradually by slipping.
        </li>
        <li>
          <strong>Changing gear.</strong> The gearbox must be unloaded while a gear is selected so the synchronisers can match speeds. Disengaging the clutch removes engine torque from the input shaft.
        </li>
        <li>
          <strong>Stopping without stalling.</strong> With the clutch disengaged the vehicle can stop while the engine keeps idling.
        </li>
        <li>
          <strong>Protecting the driveline.</strong> If torque exceeds the clutch&apos;s capacity it slips instead of passing a damaging shock load to the gearbox and axles. Damper springs in the disc also reduce torsional vibration.
        </li>
      </UL>

      <H3>Working principle of a friction clutch</H3>
      <P>
        Springs push the <strong>pressure plate</strong> towards the flywheel with an axial <strong>clamping force</strong> <M>W</M>. The <strong>friction disc</strong> is trapped between them. The flywheel and pressure plate turn with the engine; the
        disc is splined to the gearbox input shaft. Friction at the two faces of the disc resists relative sliding, so engine torque passes into the gearbox.
      </P>
      <P>
        When the driver presses the pedal, the <strong>release bearing</strong> pushes the diaphragm-spring fingers. The spring pivots on the cover and pulls the pressure plate back. The clamping force disappears, friction disappears, and the disc can
        turn at a different speed from the engine.
      </P>

      <Figure
        code="A.1"
        title="Single-plate dry clutch, engaged (section)"
        caption="Schematic proportions. The diaphragm spring presses the pressure plate towards the flywheel with force W; the disc is clamped between two driving surfaces, so it has two friction interfaces. An interactive version, with each part explained and an animated release, is in Section J."
      >
        <ClutchSectionFigure />
      </Figure>

      <H3>Main components</H3>
      <TableWrap>
        <thead>
          <tr>
            <th scope="col">Component</th>
            <th scope="col">Turns with</th>
            <th scope="col">Function</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Flywheel</td>
            <td>Engine</td>
            <td>Provides the first friction face; stores rotational energy; carries the starter ring gear.</td>
          </tr>
          <tr>
            <td>Friction disc (driven plate)</td>
            <td>Gearbox input shaft</td>
            <td>Carries friction facings on both sides; slides axially on the shaft splines; contains torsional damper springs and cushion springs.</td>
          </tr>
          <tr>
            <td>Pressure plate</td>
            <td>Engine</td>
            <td>Provides the second friction face; transmits the spring force to the disc.</td>
          </tr>
          <tr>
            <td>Diaphragm spring or coil springs</td>
            <td>Engine</td>
            <td>Produce the axial clamping force <M>W</M>.</td>
          </tr>
          <tr>
            <td>Clutch cover</td>
            <td>Engine</td>
            <td>Bolted to the flywheel; holds the springs and pressure plate.</td>
          </tr>
          <tr>
            <td>Release (throw-out) bearing</td>
            <td>Non-rotating side / spring fingers</td>
            <td>Pushes (or pulls) the spring fingers to disengage the clutch.</td>
          </tr>
          <tr>
            <td>Release fork, cable or hydraulic master and slave cylinders</td>
            <td>Stationary</td>
            <td>Transmit and multiply the driver&apos;s pedal force.</td>
          </tr>
          <tr>
            <td>Pilot bearing</td>
            <td>—</td>
            <td>Supports the nose of the input shaft inside the crankshaft or flywheel.</td>
          </tr>
        </tbody>
      </TableWrap>

      <H3>Types of clutches</H3>
      <TableWrap>
        <thead>
          <tr>
            <th scope="col">Classified by</th>
            <th scope="col">Types</th>
            <th scope="col">Typical use</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Number of driven plates</td>
            <td>Single-plate, twin-plate, multi-plate</td>
            <td>Single: most cars. Twin: high-torque cars, trucks. Multi: motorcycles, automatic transmissions, racing.</td>
          </tr>
          <tr>
            <td>Lubrication</td>
            <td>Dry, wet (running in oil)</td>
            <td>Dry: car manual gearboxes. Wet: motorcycles, automatic transmissions, wet dual-clutch transmissions.</td>
          </tr>
          <tr>
            <td>Spring type</td>
            <td>Diaphragm spring, coil spring</td>
            <td>Diaphragm: almost all modern cars. Coil: older vehicles, some heavy vehicles.</td>
          </tr>
          <tr>
            <td>Actuation</td>
            <td>Cable, hydraulic, electro-hydraulic (automated)</td>
            <td>Automated manual and dual-clutch transmissions use actuators controlled by a control unit.</td>
          </tr>
          <tr>
            <td>Engagement method</td>
            <td>Pedal-operated, centrifugal</td>
            <td>Centrifugal: small engines, scooters, mopeds.</td>
          </tr>
        </tbody>
      </TableWrap>

      <H3>Single-plate and multi-plate clutches</H3>
      <P>
        A <strong>single-plate</strong> clutch has one disc between the flywheel and pressure plate: two friction interfaces. A <strong>multi-plate</strong> clutch stacks several discs, separated by intermediate plates that turn with the driving side.
        Each extra disc adds two interfaces, so a multi-plate clutch transmits more torque <em>without</em> a larger diameter or a stronger spring — useful where space is tight (motorcycles) or torque is high (trucks, racing). The cost is more
        parts, more drag when disengaged, and more mass to synchronise.
      </P>

      <H3>Dry and wet clutches</H3>
      <P>
        A <strong>dry</strong> clutch runs in air. Its friction coefficient is relatively high (about 0.25–0.45 for organic facings), so a compact clutch can carry high torque, and drag when disengaged is low. Heat must escape through the flywheel
        and pressure plate.
      </P>
      <P>
        A <strong>wet</strong> clutch runs in oil. The oil lowers the friction coefficient (about 0.06–0.15), so it needs more interfaces for the same torque — wet clutches are almost always multi-plate. In return the oil carries heat away, wear is
        lower and engagement is smoother. The oil also causes some drag when the clutch is disengaged.
      </P>

      <H3>Engagement and disengagement</H3>
      <OL>
        <li>
          <strong>Disengaged</strong> (pedal down): no clamping force. The engine side and the gearbox side turn independently; no torque is transmitted except a small drag.
        </li>
        <li>
          <strong>Slipping</strong> (pedal partly released, the &quot;biting point&quot;): partial clamping force. Torque is transmitted, but the two sides turn at different speeds. The speed difference times the torque is converted to heat at the
          facings.
        </li>
        <li>
          <strong>Engaged</strong> (pedal released): full spring force. If engine torque is below the clutch&apos;s capacity, the faces lock together by static friction and both sides turn at the same speed. No slip, no heat.
        </li>
      </OL>

      <H3>Engine torque and clutch torque capacity</H3>
      <P>
        The <strong>torque capacity</strong> of a clutch is the largest torque it can transmit without slipping. It depends on the clamping force, the friction coefficient, the size of the friction faces and the number of friction interfaces —
        the rest of this lesson shows exactly how. For the clutch to work, its capacity must exceed the engine&apos;s maximum torque:
      </P>
      <FormulaCard
        code="A1"
        title="Condition for no slip"
        tex="T_{\text{capacity}} > T_{\text{engine,max}}"
        spoken="Clutch torque capacity must be greater than maximum engine torque"
        variables={[
          { sym: 'T_{\\text{capacity}}', name: 'Clutch torque capacity', unit: '\\text{N}\\cdot\\text{m}' },
          { sym: 'T_{\\text{engine,max}}', name: 'Maximum engine torque', unit: '\\text{N}\\cdot\\text{m}' },
        ]}
      >
        <p>
          Designers add a margin, the <strong>safety factor</strong> or reserve factor, because the friction coefficient falls when facings are hot or contaminated, and spring force can change as facings wear. Passenger-car clutches are commonly
          sized at roughly 1.2–1.6 times the maximum engine torque; the right value depends on the vehicle and the manufacturer&apos;s design rules (Section I).
        </p>
      </FormulaCard>
      <Callout kind="key">
        <p>Too little capacity and the clutch slips under full throttle, overheats and wears quickly. Too much capacity needs a stronger spring: heavier pedal, higher release-bearing load and harsher engagement.</p>
      </Callout>
    </LessonSection>
  );
}
