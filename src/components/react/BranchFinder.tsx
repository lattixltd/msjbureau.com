import { useEffect, useMemo, useState } from 'react';
import { Toggle, ToggleGroup } from 'radix-ui';
import { badge, button } from '@/lib/ui';
import { openStatus, opensLate, opensSunday, summariseHours, type HoursLabels } from '@/lib/hours';
import type { BranchView } from '@/lib/site';
import { fill } from '@/i18n/fill';
import './branch-finder.css';

type Region = { id: string; name: string; x: number; y: number; count: number };
type Props = {
  branches: BranchView[];
  regions: Region[];
  /** "home" shows the chosen region only (max 6 cards); "full" adds "All regions" and shows everything. */
  variant?: 'home' | 'full';
  defaultRegion?: string;
  whatsapp: string;
  /** Localized URL of the branches page, for "Show all" links. */
  branchesHref: string;
  labels: Labels;
  hoursLabels: HoursLabels;
};

export const FINDER_LABELS = [
  'finder.searchLabel', 'finder.searchPlaceholder', 'finder.clear', 'finder.pickRegion', 'finder.mapHint', 'finder.region', 'finder.allRegions',
  'finder.resultsFor', 'finder.allBranches', 'finder.branchesIn', 'finder.filters', 'finder.openNow', 'finder.openSundays', 'finder.openLate',
  'finder.noMatch', 'finder.askWhatsapp', 'finder.tel', 'finder.showAll', 'common.open', 'common.closed', 'common.headOffice',
  'common.directions', 'common.call', 'common.whatsapp', 'msg.nearestBranch', 'msg.me', 'msg.branchHello',
] as const;
type Labels = Record<(typeof FINDER_LABELS)[number], string>;

const ALL = 'all';
const tel = (p: string) => `tel:+220${p.replace(/\D/g, '')}`;
const fmtPhone = (p: string) => {
  const d = p.replace(/\D/g, '');
  return d.length === 7 ? `${d.slice(0, 3)} ${d.slice(3)}` : p;
};

export default function BranchFinder({ branches, regions, variant = 'home', defaultRegion = 'kmc', whatsapp, branchesHref, labels: T, hoursLabels }: Props) {
  const [region, setRegion] = useState(variant === 'full' ? ALL : defaultRegion);
  const [query, setQuery] = useState('');
  const [openNow, setOpenNow] = useState(false);
  const [sunday, setSunday] = useState(false);
  const [late, setLate] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  // Status depends on the visitor's clock, so compute it only in the browser.
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Let other parts of the page (e.g. ?q=Basse links) prefill the search.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) setQuery(q);
  }, []);

  const q = query.trim().toLowerCase();
  const list = useMemo(() => {
    return branches.filter((b) => {
      if (q) {
        const hay = `${b.name} ${b.town} ${b.landmark} ${b.regionName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      } else if (region !== ALL && b.regionId !== region) return false;
      if (sunday && !opensSunday(b.hours)) return false;
      if (late && !opensLate(b.hours)) return false;
      if (openNow && now && !openStatus(b.hours, now, hoursLabels).open) return false;
      return true;
    });
  }, [branches, q, region, sunday, late, openNow, now, hoursLabels]);

  const limit = variant === 'home' && !q ? 6 : Infinity;
  const shown = list.slice(0, limit);
  const regionName = regions.find((r) => r.id === region)?.name;
  const heading = q ? fill(T['finder.resultsFor'], { query: query.trim() }) : region === ALL ? T['finder.allBranches'] : fill(T['finder.branchesIn'], { region: regionName ?? '' });

  const pickRegion = (id: string) => {
    if (!id) return;
    setRegion(id);
    setQuery('');
  };

  return (
    <div className="bf ui-dark">
      <div className="bf__search">
        <label className="bf__search-field">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <span className="sr-only">{T['finder.searchLabel']}</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={T['finder.searchPlaceholder']} />
        </label>
        {query && (
          <button type="button" className={button({ variant: 'soft', color: 'gray', size: 2 })} onClick={() => setQuery('')}>
            {T['finder.clear']}
          </button>
        )}
      </div>

      <div className="bf__map">
        <div className="bf__map-head">
          <strong>{T['finder.pickRegion']}</strong>
          <span>{T['finder.mapHint']}</span>
        </div>
        <svg viewBox="0 0 1180 200" className="bf__svg" aria-hidden="true">
          <path d="M10 70 C 120 40, 220 60, 330 70 S 560 50, 680 72 S 900 60, 1170 78 L 1170 150 C 1000 140, 900 160, 700 140 S 450 150, 330 138 S 120 160, 10 150 Z" fill="#0d3c66" />
          <path d="M10 112 C 140 96, 240 120, 340 106 S 540 92, 640 110 S 860 126, 960 104 S 1100 98, 1170 112" fill="none" stroke="#5fb3e6" strokeWidth="6" strokeLinecap="round" />
          {regions.map((r) => {
            const on = !q && (region === r.id || region === ALL);
            return (
              <g key={r.id} className="bf__dot" onClick={() => pickRegion(r.id)}>
                <circle cx={r.x} cy={r.y} r={region === r.id ? 13 : 9} fill={on ? '#f2b233' : '#5fb3e6'} stroke="#fff" strokeWidth="3" />
                <text x={r.x} y={r.y < 100 ? r.y - 22 : r.y + 36} textAnchor="middle">
                  {r.name}
                </text>
              </g>
            );
          })}
        </svg>
        <ToggleGroup.Root type="single" value={q ? '' : region} onValueChange={pickRegion} className="bf__chips" aria-label={T['finder.region']}>
          {variant === 'full' && (
            <ToggleGroup.Item value={ALL} className="ui-toggle">
              {T['finder.allRegions']}
            </ToggleGroup.Item>
          )}
          {regions.map((r) => (
            <ToggleGroup.Item key={r.id} value={r.id} className="ui-toggle">
              {r.name} <span className="ui-toggle-count">{r.count}</span>
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </div>

      <div className="bf__bar">
        <h3 className="bf__heading" aria-live="polite">
          {heading} <span className="bf__n">· {list.length}</span>
        </h3>
        <div className="bf__filters" role="group" aria-label={T['finder.filters']}>
          <Toggle.Root pressed={openNow} onPressedChange={setOpenNow} className="ui-toggle" disabled={!now}>
            {T['finder.openNow']}
          </Toggle.Root>
          <Toggle.Root pressed={sunday} onPressedChange={setSunday} className="ui-toggle">
            {T['finder.openSundays']}
          </Toggle.Root>
          <Toggle.Root pressed={late} onPressedChange={setLate} className="ui-toggle">
            {T['finder.openLate']}
          </Toggle.Root>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="bf__empty">
          <p>{T['finder.noMatch']}</p>
          <a className={button({ color: 'amber' })} href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(fill(T['msg.nearestBranch'], { place: query || T['msg.me'] }))}`} target="_blank" rel="noopener">
            {T['finder.askWhatsapp']}
          </a>
        </div>
      ) : (
        <ul className="bf__list">
          {shown.map((b) => {
            const st = now ? openStatus(b.hours, now, hoursLabels) : null;
            return (
              <li key={b.id} className="bf__card">
                <div className="bf__card-top">
                  <div>
                    <a href={b.url} className="ui-link bf__name">
                      {b.name}
                    </a>
                    <div className="bf__where">
                      {b.landmark}, {b.town}
                    </div>
                  </div>
                  {st && <span className={badge({ color: st.open ? 'green' : 'gray' })}>{st.open ? T['common.open'] : T['common.closed']}</span>}
                </div>
                <div className="bf__meta">
                  <span>{st ? st.label : summariseHours(b.hours, hoursLabels)[0]}</span>
                  <span>{fill(T['finder.tel'], { phone: fmtPhone(b.phones[0]) })}</span>
                </div>
                <div className="bf__pills">
                  {b.headOffice && <span className={badge({ variant: 'square', color: 'amber' })}>{T['common.headOffice']}</span>}
                  {b.services.map((s) => (
                    <span key={s} className={badge({ variant: 'square', color: 'gray' })}>
                      {s}
                    </span>
                  ))}
                </div>
                <div className="bf__actions">
                  <a className={button({ size: 2 })} href={b.directions} target="_blank" rel="noopener">
                    {T['common.directions']}
                  </a>
                  <a className={button({ variant: 'outline', color: 'gray', size: 2 })} href={tel(b.phones[0])}>
                    {T['common.call']}
                  </a>
                  <a className={button({ variant: 'outline', color: 'gray', size: 2 })} href={`https://wa.me/${b.whatsapp ?? whatsapp}?text=${encodeURIComponent(fill(T['msg.branchHello'], { branch: b.name }))}`} target="_blank" rel="noopener">
                    {T['common.whatsapp']}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {list.length > shown.length && (
        <a className="ui-link bf__more" href={`${branchesHref}?q=${encodeURIComponent(region === ALL ? '' : regionName ?? '')}`}>
          {fill(T['finder.showAll'], { count: list.length, region: regionName ?? '' })}
        </a>
      )}
    </div>
  );
}
