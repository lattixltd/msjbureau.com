import { useMemo, useState } from 'react';
import { Select, Tabs } from 'radix-ui';
import { badge, selectTrigger, textField } from '@/lib/ui';
import { fill } from '@/i18n/fill';
import './rates.css';

export type Rate = { code: string; name: string; buy: number; sell: number; per: number };
export const RATES_LABELS = [
  'rates.title', 'rates.comingSoon', 'rates.modeLabel', 'rates.selling', 'rates.buying', 'rates.amountIn', 'rates.currency',
  'rates.youReceive', 'rates.youPay', 'rates.per', 'rates.buySell', 'rates.sameRate', 'rates.callFor',
] as const;
type Labels = Record<(typeof RATES_LABELS)[number], string>;
type Props = { rates: Rate[]; updatedLabel: string; published: boolean; phoneDisplay: string; compact?: boolean; labels: Labels };

const fmt = (n: number) => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function RatesCard({ rates, updatedLabel, published, phoneDisplay, compact = false, labels: T }: Props) {
  const [mode, setMode] = useState<'sell' | 'buy'>('sell');
  const [code, setCode] = useState(rates[0]?.code ?? 'GBP');
  const [amount, setAmount] = useState('100');
  const rate = rates.find((r) => r.code === code) ?? rates[0];

  const result = useMemo(() => {
    const n = Number(amount.replace(/,/g, ''));
    if (!rate || !published || !Number.isFinite(n) || n <= 0) return null;
    return (n * (mode === 'sell' ? rate.buy : rate.sell)) / rate.per;
  }, [amount, rate, mode, published]);

  return (
    <div className={`ui-card rates${compact ? ' ui-surface' : ' rates--raised'}`}>
      <div className="rates__head">
        <h2 className="rates__title">{T['rates.title']}</h2>
        <span className={badge({ color: published ? 'green' : 'gray' })}>{published ? updatedLabel : T['rates.comingSoon']}</span>
      </div>

      <Tabs.Root value={mode} onValueChange={(v) => setMode(v as 'sell' | 'buy')}>
        <Tabs.List className="ui-tabs-list" aria-label={T['rates.modeLabel']} style={{ marginTop: 16 }}>
          <Tabs.Trigger className="ui-tabs-trigger" value="sell">{T['rates.selling']}</Tabs.Trigger>
          <Tabs.Trigger className="ui-tabs-trigger" value="buy">{T['rates.buying']}</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>

      <div className="rates__fields">
        <label className="ui-field rates__amount">
          {fill(T['rates.amountIn'], { code })}
          <input className={textField(3)} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <div className="ui-field rates__cur">
          <span id="rates-cur-label">{T['rates.currency']}</span>
          <Select.Root value={code} onValueChange={setCode}>
            <Select.Trigger className={selectTrigger(3)} aria-labelledby="rates-cur-label">
              <Select.Value />
              <Select.Icon className="ui-select-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content className="ui-select-content" position="popper" sideOffset={6}>
                <Select.Viewport>
                  {rates.map((r) => (
                    <Select.Item key={r.code} value={r.code} className="ui-select-item">
                      <Select.ItemText>{r.code}</Select.ItemText>
                      <span className="ui-select-item-hint">{r.name}</span>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        </div>
      </div>

      <div className="rates__result" aria-live="polite">
        <span>{mode === 'sell' ? T['rates.youReceive'] : T['rates.youPay']}</span>
        <strong>{result === null ? 'D —' : `D ${fmt(result)}`}</strong>
      </div>

      <div className="rates__grid">
        {rates.map((r) => (
          <div key={r.code} className="rates__cell">
            <strong>
              {r.code}
              {r.per !== 1 && <span className="rates__per"> {fill(T['rates.per'], { n: r.per.toLocaleString('en-GB') })}</span>}
            </strong>
            <span>{fill(T['rates.buySell'], published ? { buy: fmt(r.buy), sell: fmt(r.sell) } : { buy: '—', sell: '—' })}</span>
          </div>
        ))}
      </div>
      <p className="rates__note">{published ? T['rates.sameRate'] : fill(T['rates.callFor'], { phone: phoneDisplay })}</p>
    </div>
  );
}
