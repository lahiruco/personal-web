/**
 * Plausibility checks on an engine specification. These flag values that are
 * inconsistent with each other or outside the range of typical production
 * engines of the same type. They are educational guidance, not engineering
 * sign-off.
 */
import type { EngineProfile, Severity } from '@/torquelab/types';
import { deriveEngineFigures } from '../models/derived';
import { hardwareOf } from '../models/hardware';
import { displacementCc } from '../calculations/geometry';

export interface SpecCheck {
  id: string;
  severity: Severity;
  title: string;
  detail: string;
}

export function checkEngineSpec(e: EngineProfile): SpecCheck[] {
  const d = deriveEngineFigures(e);
  const out: SpecCheck[] = [];
  const isDiesel = e.fuelSystem.fuel === 'diesel';
  const isTurbo = e.induction.type === 'turbocharged';

  // ── Internal consistency ────────────────────────────────────────────
  if (e.rated.torqueRpmFrom >= e.rated.torqueRpmTo) {
    out.push({
      id: 'torque-band-order',
      severity: 'critical',
      title: 'Torque band is inverted',
      detail: 'The peak-torque start RPM must be lower than the end RPM.',
    });
  }
  if (e.limits.idleRpm >= e.rated.torqueRpmFrom) {
    out.push({
      id: 'idle-above-torque',
      severity: 'critical',
      title: 'Idle speed is above the torque band',
      detail: 'Peak torque should arrive above idle speed.',
    });
  }
  if (e.rated.powerRpm > e.limits.redlineRpm) {
    out.push({
      id: 'power-above-redline',
      severity: 'critical',
      title: 'Rated power RPM exceeds the redline',
      detail: 'Peak power cannot be produced above the maximum permitted engine speed.',
    });
  }
  if (d.torqueAtRatedPowerNm > e.rated.torqueNm * 1.001) {
    out.push({
      id: 'power-torque-mismatch',
      severity: 'critical',
      title: 'Power and torque figures disagree',
      detail: `${e.rated.powerKw} kW at ${e.rated.powerRpm} rpm needs ${d.torqueAtRatedPowerNm.toFixed(0)} N·m, more than the stated peak torque of ${e.rated.torqueNm} N·m.`,
    });
  }

  // ── Mechanical stress ───────────────────────────────────────────────
  const ps = d.meanPistonSpeedAtRedline;
  if (ps > 16) {
    out.push({
      id: 'piston-speed',
      severity: 'critical',
      title: 'Very high mean piston speed',
      detail: `${ps.toFixed(1)} m/s at redline. Production diesels rarely exceed ~13–14 m/s.`,
    });
  } else if (ps > 14) {
    out.push({
      id: 'piston-speed',
      severity: 'warning',
      title: 'High mean piston speed',
      detail: `${ps.toFixed(1)} m/s at redline increases bearing and ring wear.`,
    });
  }

  const bmep = d.bmepAtPeakTorqueBar;
  const bmepWarn = isTurbo ? 24 : 12;
  const bmepCrit = isTurbo ? 28 : 15;
  if (bmep > bmepCrit) {
    out.push({
      id: 'bmep',
      severity: 'critical',
      title: 'BMEP beyond typical structural limits',
      detail: `${bmep.toFixed(1)} bar at peak torque. Expect head-gasket, piston and con-rod stress.`,
    });
  } else if (bmep > bmepWarn) {
    out.push({
      id: 'bmep',
      severity: 'warning',
      title: 'High BMEP',
      detail: `${bmep.toFixed(1)} bar at peak torque is at the top of the production range.`,
    });
  }

  // ── Induction & fuel system ─────────────────────────────────────────
  if (isTurbo && e.induction.maxBoostBar > 3) {
    out.push({
      id: 'boost',
      severity: 'critical',
      title: 'Boost beyond typical single-turbo capability',
      detail: `${e.induction.maxBoostBar.toFixed(2)} bar gauge risks compressor overspeed and high cylinder pressure.`,
    });
  } else if (isTurbo && e.induction.maxBoostBar > 2.2) {
    out.push({
      id: 'boost',
      severity: 'warning',
      title: 'High boost pressure',
      detail: 'Charge temperature and turbo speed rise quickly above ~2.2 bar.',
    });
  }
  if (!isTurbo && e.induction.maxBoostBar > 0) {
    out.push({
      id: 'na-boost',
      severity: 'info',
      title: 'Boost ignored',
      detail: 'A naturally aspirated engine has no boost; the value will not be used.',
    });
  }
  if (isDiesel && e.fuelSystem.injection === 'common-rail') {
    if (e.fuelSystem.maxRailPressureBar > 2500) {
      out.push({
        id: 'rail',
        severity: 'warning',
        title: 'Rail pressure above current production systems',
        detail: 'Most passenger-car common-rail systems operate at or below ~2,500 bar.',
      });
    } else if (e.fuelSystem.maxRailPressureBar < 1000) {
      out.push({
        id: 'rail',
        severity: 'warning',
        title: 'Low rail pressure',
        detail: 'Poor atomisation at low rail pressure raises smoke and particulate output.',
      });
    }
  }
  if (isDiesel && (e.geometry.compressionRatio < 14 || e.geometry.compressionRatio > 22)) {
    out.push({
      id: 'cr',
      severity: 'warning',
      title: 'Unusual diesel compression ratio',
      detail: 'Compression-ignition engines typically run 14:1 to 22:1. Low ratios hurt cold starting.',
    });
  }
  if (isDiesel && d.specificPowerKwPerL > 75) {
    out.push({
      id: 'specific-power',
      severity: 'warning',
      title: 'High specific output',
      detail: `${d.specificPowerKwPerL.toFixed(0)} kW/L is high for a diesel; thermal load and EGT will be significant.`,
    });
  }

  // ── Hardware limits ─────────────────────────────────────────────────
  const hw = hardwareOf(e);
  if (hw.designTorqueNm < e.rated.torqueNm) {
    out.push({
      id: 'hw-design-torque',
      severity: 'critical',
      title: 'Rated torque above the hardware design limit',
      detail: `The engine is rated for ${e.rated.torqueNm} N·m but its parts are designed for ${hw.designTorqueNm} N·m. Even the stock calibration would overstress it.`,
    });
  } else if (hw.designTorqueNm < e.rated.torqueNm * 1.05) {
    out.push({
      id: 'hw-design-torque',
      severity: 'warning',
      title: 'Little mechanical margin',
      detail: 'Production engines are designed with a margin above their rated torque. Here there is less than 5 %.',
    });
  }
  if (isTurbo && hw.turboMaxBoostBar < e.induction.maxBoostBar) {
    out.push({
      id: 'hw-turbo',
      severity: 'critical',
      title: 'Turbo cannot reach the rated boost',
      detail: `The compressor tops out at ${hw.turboMaxBoostBar.toFixed(2)} bar, below the ${e.induction.maxBoostBar.toFixed(2)} bar the engine is specified for.`,
    });
  }
  const ccPerCyl = displacementCc(e.geometry) / Math.max(1, e.geometry.cylinders);
  if (isDiesel && hw.injectorMaxMg < 0.11 * ccPerCyl) {
    out.push({
      id: 'hw-injector',
      severity: 'warning',
      title: 'Small injectors for this displacement',
      detail: `${hw.injectorMaxMg} mg/stroke may not be enough fuel to reach the rated torque from ${ccPerCyl.toFixed(0)} cc per cylinder.`,
    });
  }

  return out;
}

export function worstSeverity(checks: SpecCheck[]): Severity | null {
  if (checks.some((c) => c.severity === 'critical')) return 'critical';
  if (checks.some((c) => c.severity === 'warning')) return 'warning';
  if (checks.length) return 'info';
  return null;
}
