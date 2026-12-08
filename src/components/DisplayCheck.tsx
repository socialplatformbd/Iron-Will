import { useCallback, useEffect, useState } from 'react';
import { Copy, Smartphone } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useApp } from '@/context/AppContext';
import { APP_VERSION } from '@/data/constants';
import { tr } from '@/i18n';

interface Info {
  width: number;
  height: number;
  ratio: number;
  portrait: boolean;
  fontPx: number;
  installed: boolean;
  safeTop: number;
  safeBottom: number;
}

/** Reads the real screen numbers so a layout problem on any phone can be described (and copied) exactly. */
function measure(): Info {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
  document.body.appendChild(probe);
  const cs = getComputedStyle(probe);
  const safeTop = parseFloat(cs.paddingTop) || 0;
  const safeBottom = parseFloat(cs.paddingBottom) || 0;
  probe.remove();
  return {
    width: Math.round(window.innerWidth),
    height: Math.round(window.innerHeight),
    ratio: Math.round(window.devicePixelRatio * 100) / 100,
    portrait: window.innerHeight >= window.innerWidth,
    fontPx: Math.round(parseFloat(getComputedStyle(document.documentElement).fontSize) * 10) / 10,
    installed: window.matchMedia?.('(display-mode: standalone)').matches === true,
    safeTop: Math.round(safeTop),
    safeBottom: Math.round(safeBottom),
  };
}

export function DisplayCheck() {
  const { prefs } = useApp();
  const toast = useToast();
  const [info, setInfo] = useState<Info | null>(null);

  const refresh = useCallback(() => setInfo(measure()), []);

  useEffect(() => {
    refresh();
    window.addEventListener('resize', refresh);
    window.addEventListener('orientationchange', refresh);
    return () => {
      window.removeEventListener('resize', refresh);
      window.removeEventListener('orientationchange', refresh);
    };
  }, [refresh, prefs.textScale, prefs.lang]);

  if (!info) return null;

  const scaleLabel = prefs.textScale === 'small' ? tr('Small') : prefs.textScale === 'large' ? tr('Large') : tr('Normal');
  const rows: [string, string][] = [
    [tr('Screen (CSS px)'), `${info.width} × ${info.height}`],
    [tr('Pixel ratio'), String(info.ratio)],
    [tr('Orientation'), info.portrait ? tr('Portrait') : tr('Landscape')],
    [tr('Base text size'), `${info.fontPx}px`],
    [tr('Text size'), scaleLabel],
    [tr('Safe areas (top / bottom)'), `${info.safeTop}px / ${info.safeBottom}px`],
    [tr('Installed app'), info.installed ? tr('Yes') : tr('No')],
    [tr('Language'), prefs.lang === 'bn' ? 'বাংলা' : 'English'],
    [tr('Version'), APP_VERSION],
  ];

  const copy = async () => {
    const text = ['Iron Will display check', ...rows.map(([k, v]) => `${k}: ${v}`)].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast.success(tr('Copied'));
    } catch {
      toast.error(tr('Could not copy'), tr('Your browser blocked clipboard access.'));
    }
  };

  return (
    <Card>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Smartphone className="h-4 w-4 text-accent" /> {tr('How the app sees your screen')}
      </div>
      <dl className="divide-y divide-line text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 py-2">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-muted">{tr('If something looks cut off or too big, copy these numbers and send them with a screenshot so it can be fixed for your phone.')}</p>
      <Button className="mt-3" variant="secondary" full icon={<Copy className="h-4 w-4" />} onClick={() => void copy()}>
        {tr('Copy details')}
      </Button>
    </Card>
  );
}
