'use client';

import { useEffect, useMemo } from 'react';
import { T, useT } from '@/i18n/client';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { CHANNEL_HELP as H } from '@/torquelab/data/simulator/explanations';
import { useActiveCalibration } from '@/torquelab/hooks/useActiveCalibration';
import { useEngineSimulation } from '@/torquelab/hooks/useEngineSimulation';
import { fmt } from '@/torquelab/lib/format';
import { kwToHp } from '@/torquelab/engine';
import { PageHeader, Panel, Readout, SimulatedTag, type Tone } from '@/torquelab/components/ui';
import { ArcGauge } from './ArcGauge';
import { TrendChart, type TrendLane } from './TrendChart';
import { ControlPanel } from './ControlPanel';
import { LimiterPanel } from './LimiterPanel';
import { EventLog } from './EventLog';
import { OperatingPointPanel } from './OperatingPointPanel';
import { LimitingFactors } from './LimitingFactors';
import { CylinderPanel } from './cylinder/CylinderPanel';
import { RelatedLessons } from '@/torquelab/components/learning/RelatedLessons';

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA' || el.isContentEditable);

export function SimulatorView() {
  const t = useT();
  const { engine, mode, calibrationsFor, setActiveCalibration, u } = useTorqueLab();
  const { active: calibration, saved, stock } = useActiveCalibration(engine);
  const calOptions = useMemo(
    () => [{ id: null, name: stock.name }, ...calibrationsFor(engine.id).map((c) => ({ id: c.id, name: c.name }))],
    [stock.name, calibrationsFor, engine.id],
  );
  const sim = useEngineSimulation(engine, calibration, saved ? stock : null);
  const { out, inputs } = sim;
  const advanced = mode === 'advanced';

  // Keyboard controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'i') sim.setIgnition(!inputs.ignition);
      else if (e.key === 'ArrowUp') sim.setPedal(inputs.pedal + 0.1);
      else if (e.key === 'ArrowDown') sim.setPedal(inputs.pedal - 0.1);
      else if (k === '0') sim.setPedal(0);
      else if (k === 'f') sim.setPedal(1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sim, inputs.ignition, inputs.pedal]);

  const maxBoost = engine.induction.maxBoostBar;
  const rpmMax = Math.ceil((engine.limits.redlineRpm + 400) / 1000) * 1000;
  const boostMax = Math.max(2, Math.ceil(maxBoost * 1.4 * 2) / 2);
  const imperial = u.system === 'imperial';
  // Boost gauge scale in the display unit: 0.5 bar steps, or 5 psi steps.
  const boostScale = imperial
    ? { max: Math.ceil(u.convert('pressure', boostMax) / 5) * 5, step: 5, minor: 5, decimals: 1, tickDecimals: 0 }
    : { max: boostMax, step: 0.5, minor: 5, decimals: 2, tickDecimals: 1 };

  const lanes = useMemo<TrendLane[]>(
    () => [
      { channel: 'rpm', label: 'Engine speed', unit: 'rpm', color: '#2ee6ff', min: 0, max: rpmMax },
      {
        channel: 'torque',
        label: 'Torque',
        unit: u.label('torque'),
        color: '#e4e8ee',
        min: 0,
        max: Math.ceil(u.convert('torque', engine.rated.torqueNm * 1.4) / 100) * 100,
        toDisplay: (v) => u.convert('torque', v),
      },
      {
        channel: 'boost',
        label: 'Boost',
        unit: u.label('pressure'),
        color: '#9aa5b6',
        min: 0,
        max: boostScale.max,
        decimals: boostScale.decimals,
        limit: u.convert('pressure', maxBoost),
        toDisplay: (v) => u.convert('pressure', v),
      },
      {
        channel: 'egt',
        label: 'EGT',
        unit: u.label('temperature'),
        color: '#ffb020',
        min: 0,
        max: imperial ? 1800 : 1000,
        limit: u.convert('temperature', engine.limits.egtLimitC),
        toDisplay: (v) => u.convert('temperature', v),
      },
    ],
    [rpmMax, boostScale.max, boostScale.decimals, maxBoost, engine.rated.torqueNm, engine.limits.egtLimitC, u, imperial],
  );

  const egtTone: Tone = out.egtC > engine.limits.egtLimitC ? 'red' : out.egtC > engine.limits.egtLimitC - 40 ? 'amber' : 'default';
  const coolTone: Tone = out.coolantC > 105 ? 'red' : out.coolantC > 98 ? 'amber' : out.coolantC < 60 ? 'cyan' : 'default';
  const afrStr = Number.isFinite(out.afr) && out.afr < 99 ? fmt(out.afr, 1) : '—';
  const lamStr = Number.isFinite(out.lambda) && out.lambda < 9.9 ? fmt(out.lambda, 2) : '—';
  const afrTone: Tone = Number.isFinite(out.lambda) && out.lambda < 1.2 ? 'amber' : 'default';

  return (
    <div className="space-y-5">
      <PageHeader
        code="04"
        eyebrow="Engine Simulator"
        title="Engine Simulator"
        description={
          <>
            {saved ? <T>Run the {engine.code} on the calibration “{saved.name}”.</T> : <T>Run the {engine.code} on its stock calibration.</T>}{' '}
            <T>Every output comes from a simplified physical model and is a{' '}
            <span className="text-tl-amber">simulated estimate</span>, not a measurement.</T>
          </>
        }
        actions={<SimulatedTag />}
      />

      <div className="grid gap-5 xl:grid-cols-[330px_minmax(0,1fr)]">
        <div className="space-y-5">
          <ControlPanel
            engine={engine}
            inputs={inputs}
            phase={out.phase}
            advanced={advanced}
            calibrationName={calibration.name}
            calibrations={calOptions}
            activeCalibrationId={saved?.id ?? null}
            onCalibration={(id) => setActiveCalibration(engine.id, id)}
            onIgnition={sim.setIgnition}
            onPedal={sim.setPedal}
            onLoad={sim.setLoad}
            onDynoRpm={sim.setDynoRpm}
            onReset={sim.reset}
          />
          <div className="hidden xl:block">
            <LimiterPanel out={out} />
          </div>
        </div>

        <div className="min-w-0 space-y-5">
          <Panel title="Instruments" code="INS" bodyClassName="p-0">
            <div className="grid gap-px bg-tl-line md:grid-cols-[1.15fr_1fr]">
              <div className="grid grid-cols-2 gap-2 bg-tl-panel p-4">
                <ArcGauge
                  label="Engine"
                  unit="rpm"
                  value={out.rpm}
                  min={0}
                  max={rpmMax}
                  majorStep={1000}
                  minorPerMajor={4}
                  redFrom={engine.limits.redlineRpm}
                  tickDivisor={1000}
                  alert={out.limiters.revLimiter}
                  sub="× 1000 on scale"
                />
                <ArcGauge
                  label="Boost"
                  unit={u.label('pressure')}
                  value={u.convert('pressure', out.boostBar)}
                  min={0}
                  max={boostScale.max}
                  majorStep={boostScale.step}
                  minorPerMajor={boostScale.minor}
                  redFrom={u.convert('pressure', maxBoost * 1.05)}
                  decimals={boostScale.decimals}
                  tickDecimals={boostScale.tickDecimals}
                  alert={out.limiters.overboost}
                  sub={`Target ${u.format('pressure', out.op.boostTargetBar, 2)}`}
                />
              </div>
              <div className="grid grid-cols-2 gap-px bg-tl-line sm:grid-cols-3 md:grid-cols-2 2xl:grid-cols-3 [&>*]:bg-tl-panel [&>*]:p-4">
                <Readout label="Torque" hint={H.torque} value={u.value('torque', out.torqueNm)} unit={u.label('torque')} tone="cyan" sub={`Limit ${u.value('torque', out.op.torqueLimitNm)}`} />
                <Readout
                  label="Power"
                  hint={H.power}
                  value={u.value('power', Math.max(0, out.powerKw), 1)}
                  unit={u.label('power')}
                  sub={imperial ? `${fmt(Math.max(0, out.powerKw), 1)} kW` : `${fmt(Math.max(0, kwToHp(out.powerKw)))} hp`}
                />
                <Readout label="Fuel" hint={H.fuel} value={u.value('fuelRate', out.fuelLph, 1)} unit={u.label('fuelRate')} sub={`${fmt(out.fuelMg, 1)} mg/stroke`} />
                <Readout label="EGT" hint={H.egt} value={u.value('temperature', out.egtC)} unit={u.label('temperature')} tone={egtTone} sub={`Limit ${u.format('temperature', engine.limits.egtLimitC)}`} />
                <Readout
                  label="Coolant"
                  hint={H.coolant}
                  value={u.value('temperature', out.coolantC)}
                  unit={u.label('temperature')}
                  tone={coolTone}
                  sub={out.coolantC < 60 ? 'Cold — idle raised' : `Thermostat ${u.format('temperature', 88)}`}
                />
                <Readout label="AFR" hint={H.afr} value={afrStr} unit=": 1" tone={afrTone} sub={`λ ${lamStr}`} />
                {advanced && (
                  <>
                    <Readout label="BSFC" hint={H.bsfc} value={out.bsfc ? fmt(out.bsfc) : '—'} unit="g/kWh" sub="Lower is better" />
                    <Readout label="Smoke" hint={H.smoke} value={fmt(out.smokePct)} unit="%" tone={out.smokePct > 20 ? 'amber' : 'default'} sub="Opacity estimate" />
                    <Readout
                      label="Rail"
                      hint="Common-rail fuel pressure — actual vs map target."
                      value={u.value('pressure', out.railBar)}
                      unit={u.label('pressure')}
                      sub={`Target ${u.value('pressure', out.op.railTargetBar)}`}
                    />
                  </>
                )}
              </div>
            </div>
          </Panel>

          <CylinderPanel engine={engine} out={out} refOut={sim.refOut} advanced={advanced} u={u} />

          <LimitingFactors out={out} />

          <Panel title="Live trends · last 30 s" code="TRD" actions={<SimulatedTag label="Simulated" />}>
            <TrendChart trend={sim.trend} version={sim.trendVersion} lanes={lanes} />
          </Panel>

          <div className="grid gap-5 2xl:grid-cols-2">
            <div className="xl:hidden">
              <LimiterPanel out={out} />
            </div>
            <EventLog events={sim.events} explain />
            {advanced && <OperatingPointPanel out={out} />}
          </div>
        </div>
      </div>

      <RelatedLessons
        lessonIds={['efi-fundamentals', 'turbocharging', 'injection-timing']}
        links={[{ label: 'Diagnostics', href: '/torquelab/diagnostics', text: 'Drive the engine with faults and read the codes the ECU sets.' }]}
        note="The readouts above — lambda, boost, timing, EGT — are explained step by step in these lessons."
      />

      <p className="border-t border-tl-line pt-4 text-xs leading-relaxed text-tl-dim">
        {t('TorqueLab uses a simplified, educational engine model. Values are internally consistent estimates for learning how calibration parameters interact — they are not predictions for any real engine and must not be used to calibrate a vehicle.')}
      </p>
    </div>
  );
}
