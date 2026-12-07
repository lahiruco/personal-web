/**
 * Plain-language explanations shown by the Engine Simulator when ECU limiters
 * and protections act. Educational content — kept separate from the UI.
 */
import type { ConstraintId, ConstraintKind, LimiterFlags } from '@/torquelab/engine/simulation';

export type LimiterId = keyof LimiterFlags;

export const LIMITER_INFO: Record<LimiterId, { label: string; short: string; explain: string; severity: 'info' | 'warning' | 'critical' }> = {
  injector: {
    label: 'Injector limit',
    short: 'Fuel request above injector capacity',
    explain:
      'The calibration asked for more fuel per stroke than the injectors can physically deliver. The extra request is simply not injected — a hardware limit no map value can get past.',
    severity: 'warning',
  },
  smoke: {
    label: 'Smoke limiter',
    short: 'Fuel capped by air mass',
    explain:
      'The ECU capped fuel because there is not enough air to burn more cleanly. This is common right after you press the pedal — the turbo has not built boost yet (turbo lag).',
    severity: 'info',
  },
  torque: {
    label: 'Torque limiter',
    short: 'Torque capped by ECU',
    explain:
      'Torque reached the limit the ECU allows at this speed. Extra fuel would not add torque here — the limiter protects the gearbox and driveline.',
    severity: 'info',
  },
  egtProtection: {
    label: 'EGT protection',
    short: 'Fuel reduced — exhaust too hot',
    explain:
      'Exhaust gas temperature passed its limit, so the ECU is removing fuel to protect the turbine and pistons. Rich mixtures and late injection timing both raise EGT.',
    severity: 'critical',
  },
  revLimiter: {
    label: 'Rev limiter',
    short: 'Fuel cut at redline',
    explain: 'Engine speed reached the redline, so the ECU is cutting fuel to stop it over-revving.',
    severity: 'warning',
  },
  overboost: {
    label: 'Overboost',
    short: 'Boost above turbo spec',
    explain:
      'Boost pressure is above what this turbocharger is specified for. Cylinder pressure and turbo shaft speed rise sharply — a common cause of turbo and head-gasket failure.',
    severity: 'critical',
  },
};

export const CHANNEL_HELP: Record<string, string> = {
  rpm: 'Crankshaft speed in revolutions per minute.',
  torque: 'Twisting force at the crankshaft (brake torque, after friction).',
  power: 'Rate of doing work: torque × speed.',
  boost: 'Intake manifold pressure above atmospheric, produced by the turbocharger.',
  fuel: 'Fuel used per hour at the current operating point.',
  bsfc: 'Brake-specific fuel consumption — grams of fuel per kWh of work. Lower is more efficient.',
  egt: 'Exhaust gas temperature before the turbine.',
  coolant: 'Engine coolant temperature. The thermostat opens around 88 °C.',
  afr: 'Air-fuel ratio by mass. Diesels always run lean; below ~18:1 smoke rises quickly.',
  lambda: 'Air available ÷ air needed to burn all the fuel. λ = 1 is stoichiometric.',
  smoke: 'Estimated exhaust opacity. Rises when fuel is injected without enough air.',
};

/** Labels and explanations for every limiting factor the simulator reports. */
export const CONSTRAINT_INFO: Record<ConstraintId, { label: string; explain: string }> = {
  revLimiter: { label: 'Rev limiter', explain: 'Fuel cut at the redline.' },
  injector: { label: 'Injector capacity', explain: 'The injectors cannot deliver more fuel per stroke.' },
  smoke: { label: 'Smoke limiter', explain: 'Fuel capped by the air in the cylinder.' },
  torque: { label: 'Torque limiter', explain: 'Torque capped by the ECU at this speed.' },
  egtProtection: { label: 'EGT protection', explain: 'Fuel reduced because the exhaust is too hot.' },
  turboCapacity: { label: 'Turbo capacity', explain: 'The turbo cannot make the boost the map asks for here.' },
  turboLag: { label: 'Turbo lag', explain: 'Boost is still building towards its target.' },
  railCapacity: { label: 'Rail pump limit', explain: 'The map asks for more rail pressure than the pump can make.' },
  timing: { label: 'Timing off optimum', explain: 'Injection timing is away from the most efficient point.' },
  limpMode: { label: 'Limp mode', explain: 'The ECU has detected a fault and capped torque and boost to protect the engine.' },
};

export const CONSTRAINT_KIND_LABEL: Record<ConstraintKind, string> = {
  ecu: 'ECU limiter',
  hardware: 'Hardware limit',
  physics: 'Physics',
};
