'use client';

import type { FigureId } from '@/torquelab/data/learning/lessons';
import { FIGURE_TITLE } from '@/torquelab/data/learning/lessons';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { useStockCalibration } from '@/torquelab/hooks/useStockCalibration';
import { FigureFrame } from './figures/common';
import { EcuLoopFigure } from './figures/EcuLoopFigure';
import { MixtureFigure } from './figures/MixtureFigure';
import { CommonRailFigure } from './figures/CommonRailFigure';
import { TurboFigure } from './figures/TurboFigure';
import { TimingFigure } from './figures/TimingFigure';
import { MapLookupFigure } from './figures/MapLookupFigure';

/** An interactive figure, run on the selected engine and its active calibration. */
export function LessonFigure({ id, number }: { id: FigureId; number: string }) {
  const tl = useTorqueLab();
  const { engine, mode } = tl;
  const stock = useStockCalibration(engine);
  const calibration = tl.activeCalibrationFor(engine.id) ?? stock;
  const usesCal = id === 'mixture' || id === 'mapLookup';
  const caption = !usesCal
    ? `Interactive — ${engine.name}.`
    : calibration.stock
      ? `Interactive — ${engine.name}, stock calibration.`
      : `Interactive — ${engine.name}, calibration “${calibration.name}”.`;

  return (
    <FigureFrame title={FIGURE_TITLE[id]} number={number} caption={caption}>
      {id === 'ecuLoop' && <EcuLoopFigure engine={engine} />}
      {id === 'mixture' && <MixtureFigure engine={engine} calibration={calibration} />}
      {id === 'commonRail' && <CommonRailFigure engine={engine} />}
      {id === 'turbo' && <TurboFigure engine={engine} />}
      {id === 'timing' && <TimingFigure engine={engine} />}
      {id === 'mapLookup' && <MapLookupFigure calibration={calibration} mode={mode} />}
    </FigureFrame>
  );
}
