'use client';

import { useEffect, useState } from 'react';
import { LayoutDashboard, RefreshCw, RotateCcw } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import { isChunkLoadError, reloadForNewBuild } from '@/torquelab/lib/chunkRecovery';
import { Button, ButtonLink } from '@/torquelab/components/ui';
import { StatusScreen } from '@/torquelab/components/shell/StatusScreen';

/** A TorqueLab page failed while rendering. The shell (navigation) stays usable. */
export default function TorqueLabError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  const chunk = isChunkLoadError(error);
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    if (chunk) setReloading(reloadForNewBuild());
    else console.error(error);
  }, [chunk, error]);

  if (reloading)
    return (
      <StatusScreen code="UPD" eyebrow="New version" title="Updating TorqueLab…" tone="cyan">
        <p>{t('A newer version of TorqueLab was published while this tab was open. Reloading to fetch it — your work is saved.')}</p>
      </StatusScreen>
    );

  return (
    <StatusScreen
      code="ERR"
      eyebrow={chunk ? 'Couldn’t load' : 'Something went wrong'}
      title={chunk ? 'This page didn’t load' : 'This page stopped working'}
      tone={chunk ? 'amber' : 'red'}
      actions={
        <>
          {chunk ? (
            <Button variant="primary" onClick={() => window.location.reload()}>
              <RefreshCw size={14} /> {t('Reload page')}
            </Button>
          ) : (
            <Button variant="primary" onClick={reset}>
              <RotateCcw size={14} /> {t('Try again')}
            </Button>
          )}
          <ButtonLink href="/torquelab" variant="secondary">
            <LayoutDashboard size={14} /> {t('Dashboard')}
          </ButtonLink>
        </>
      }
      footer={
        error.digest || process.env.NODE_ENV === 'development' ? (
          <p className="tl-num break-words text-[11.5px] text-tl-dim">
            {process.env.NODE_ENV === 'development' && <span className="block text-tl-muted">{error.message}</span>}
            {error.digest && <><T>Reference {error.digest}</T></>}
          </p>
        ) : undefined
      }
    >
      {chunk ? (
        <p>{t('Part of the app couldn’t be downloaded — usually a dropped connection or a new version being published. Reloading normally fixes it.')}</p>
      ) : (
        <p>{t('An unexpected error stopped this page. The rest of TorqueLab still works — try again, or open another module from the menu.')}</p>
      )}
      <p>{t('Your engines, calibrations, dyno runs and lesson progress are saved in this browser and aren’t affected.')}</p>
    </StatusScreen>
  );
}
