import type { ComponentKind, Principle, VehicleSystem } from '@/torquelab/engine/sensors';

export const SYSTEM_LABEL: Record<VehicleSystem, string> = {
  air: 'Air', fuel: 'Fuel', combustion: 'Combustion', exhaust: 'Exhaust', chassis: 'Chassis', body: 'Body', safety: 'Safety',
};
export const KIND_LABEL: Record<ComponentKind, string> = { sensor: 'Sensors', actuator: 'Actuators' };
export const PRINCIPLE_LABEL: Record<Principle, string> = {
  thermistor: 'Thermistor', piezoresistive: 'Piezoresistive', inductive: 'Inductive', hall: 'Hall', 'hot-film': 'Hot film',
  'strain-gauge': 'Strain gauge', potentiometer: 'Potentiometer', electrochemical: 'Electrochemical', piezoelectric: 'Piezoelectric',
  solenoid: 'Solenoid', motor: 'Motor',
};
