'use client';

import { useEffect, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import { NO_FAULT_SETUP, type FaultSetup } from '@/torquelab/engine/diagnostics';
import { engineConstants } from '@/torquelab/engine/simulation';
import { DIAG_DISCLAIMER, DIAG_GUIDE, DRIVE_PRESETS, SCENARIOS, type DrivePreset, type Scenario } from '@/torquelab/data/diagnostics/explanations';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { useStockCalibration } from '@/torquelab/hooks/useStockCalibration';
import { useDiagnosticsSession } from '@/torquelab/hooks/useDiagnosticsSession';
import { PageHeader, SimulatedTag } from '@/torquelab/components/ui';
import { StatusStrip } from './StatusStrip';
import { DrivePanel } from './DrivePanel';
import { FaultPanel, type MysteryState } from './FaultPanel';
import { CodesPanel } from './CodesPanel';
import { LiveDataPanel } from './LiveDataPanel';
import { MonitorsPanel } from './MonitorsPanel';
import { EcuPanel } from './EcuPanel';
import { ScopePanel } from './ScopePanel';
import { RelatedLessons } from '@/torquelab/components/learning/RelatedLessons';

export function DiagnosticsView() {
  const t = useT();
  const { hydrated } = useTorqueLab();
  // The active calibration lives in the browser's workspace.
  if (!hydrated) return <div className="py-24 text-center text-sm text-tl-dim">{t('Loading workspace…')}</div>;
  return <DiagnosticsBench />;
}

function DiagnosticsBench() {
  const t = useT();
  const tl = useTorqueLab();
  const { engine, mode } = tl;
  const stock = useStockCalibration(engine);
  const calibration = tl.activeCalibrationFor(engine.id) ?? stock;
  const c = engineConstants(engine);
  const ctl = useDiagnosticsSession(engine, calibration);
  const s = ctl.session;

  const [preset, setPreset] = useState<DrivePreset>('idle');
  const [scenario, setScenario] = useState<string | null>(null);
  const [mystery, setMystery] = useState<MysteryState | null>(null);
  const [showTrue, setShowTrue] = useState(false);
  const truthLocked = mystery !== null && !mystery.revealed;

  const choosePreset = (p: DrivePreset) => {
    setPreset(p);
    ctl.setDriver({ pedal: DRIVE_PRESETS[p].pedal, load: DRIVE_PRESETS[p].load });
  };

  const applyScenario = (sc: Scenario) => {
    ctl.setFaults(sc.setup);
    // The thermostat check needs a cold engine: restart cold, ready to drive.
    if (sc.coldStart) {
      ctl.reset({ coldStart: true });
      ctl.setDriver({ ignition: true });
      choosePreset('cruise');
      ctl.setSpeed(20);
    }
  };

  const pickScenario = (sc: Scenario) => {
    setMystery(null);
    setScenario(sc.id);
    applyScenario(sc);
  };

  const custom = (f: FaultSetup) => {
    setMystery(null);
    setScenario(null);
    ctl.setFaults(f);
  };

  const newMystery = () => {
    const pool = SCENARIOS.filter((x) => x.id !== mystery?.id);
    const sc = pool[Math.floor(Math.random() * pool.length)];
    setMystery({ id: sc.id, guess: null, verdict: null, revealed: false });
    setScenario(sc.id);
    applyScenario(sc);
    if (!sc.coldStart) ctl.setDriver({ ignition: true });
  };

  // `?mystery=1` (from the Dashboard) starts a mystery fault straight away.
  const autoMystery = useRef(false);
  useEffect(() => {
    if (autoMystery.current) return;
    autoMystery.current = true;
    if (new URLSearchParams(window.location.search).get('mystery') === '1') newMystery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-5">
      <PageHeader
        code="06"
        eyebrow="Diagnostics"
        title="Diagnostics"
        description={
          <>
            <T>Drive the <b className="font-semibold text-tl-fg">{engine.code}</b>, break something, and diagnose it the way a technician would: trouble codes, freeze frames,
            live data and self-checks from a simulated ECU.</T>
          </>
        }
        actions={<SimulatedTag />}
      />

      <p className="flex items-start gap-2 text-[11.5px] text-tl-dim">
        <ShieldAlert size={14} className="mt-px shrink-0" /> {t(DIAG_DISCLAIMER)}
      </p>

      {mode === 'beginner' && (
        <div className="grid gap-px border border-tl-line bg-tl-line md:grid-cols-3">
          {DIAG_GUIDE.map((g) => (
            <div key={g.title} className="bg-tl-panel p-4">
              <div className="text-[12.5px] font-semibold text-tl-fg">{t(g.title)}</div>
              <p className="mt-1 text-[12px] leading-relaxed text-tl-muted">{t(g.body)}</p>
            </div>
          ))}
        </div>
      )}

      <StatusStrip session={s} speed={ctl.speed} />

      <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <DrivePanel engine={engine} mode={mode} ctl={ctl} preset={preset} onPreset={choosePreset} />
          <FaultPanel
            mode={mode}
            faults={s.faults}
            activeScenario={scenario}
            mystery={mystery}
            onScenario={pickScenario}
            onCustom={custom}
            onClear={() => {
              setScenario(null);
              setMystery(null);
              ctl.setFaults(NO_FAULT_SETUP);
            }}
            onMystery={newMystery}
            onGuess={(id) => setMystery((m) => (m ? { ...m, guess: id, verdict: id === m.id ? 'right' : 'wrong', revealed: id === m.id || m.revealed } : m))}
            onReveal={() => setMystery((m) => (m ? { ...m, revealed: true } : m))}
          />
        </div>

        <div className="min-w-0 space-y-5">
          <CodesPanel codes={s.codes} mode={mode} onClear={ctl.clearCodes} />
          <ScopePanel scope={ctl.scope} version={ctl.version} c={c} showTruth={mode === 'advanced' && showTrue && !truthLocked} />
          <LiveDataPanel session={s} c={c} mode={mode} showTrue={showTrue} onShowTrue={setShowTrue} truthLocked={truthLocked} />
          <div className="grid gap-5 2xl:grid-cols-2">
            <MonitorsPanel session={s} mode={mode} />
            <EcuPanel session={s} mode={mode} calibrationName={calibration.name} driverPedal={ctl.driver.pedal} />
          </div>
        </div>
      </div>

      <RelatedLessons
        lessonIds={['ecu-architecture', 'turbocharging', 'common-rail']}
        note="How sensors report to the ECU, and how it spots a broken circuit, is covered in lesson 1. Lessons 3 and 4 explain the systems behind the rail and boost codes."
      />
    </div>
  );
}
