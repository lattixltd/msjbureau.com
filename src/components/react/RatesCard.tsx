import { useMemo, useState } from 'react';
import { Select, Tabs } from 'radix-ui';
import { badge, selectTrigger, textField } from '@/lib/ui';
import './rates.css';

export type Rate = { code: string; name: string; buy: number; sell: number; per: number };
type Props = { rates: Rate[]; updatedLabel: string; published: boolean; phoneDisplay: string; compact?: boolean };

const fmt = (n: number) => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function RatesCard({ rates, updatedLabel, published, phoneDisplay, compact = false }: Props) {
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
        <h2 className="rates__title">Today's rates</h2>
        <span className={badge({ color: published ? 'green' : 'gray' })}>{published ? updatedLabel : 'Rates coming soon'}</span>
      </div>

      <Tabs.Root value={mode} onValueChange={(v) => setMode(v as 'sell' | 'buy')}>
        <Tabs.List className="ui-tabs-list" aria-label="What do you want to do?" style={{ marginTop: 16 }}>
          <Tabs.Trigger className="ui-tabs-trigger" value="sell">I'm selling</Tabs.Trigger>
          <Tabs.Trigger className="ui-tabs-trigger" value="buy">I'm buying</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>

      <div className="rates__fields">
        <label className="ui-field rates__amount">
          Amount in {code}
          <input className={textField(3)} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <div className="ui-field rates__cur">
          <span id="rates-cur-label">Currency</span>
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
        <span>{mode === 'sell' ? 'You receive' : 'You pay'}</span>
        <strong>{result === null ? 'D —' : `D ${fmt(result)}`}</strong>
      </div>

      <div className="rates__grid">
        {rates.map((r) => (
          <div key={r.code} className="rates__cell">
            <strong>
              {r.code}
              {r.per !== 1 && <span className="rates__per"> per {r.per.toLocaleString('en-GB')}</span>}
            </strong>
            <span>{published ? `Buy ${fmt(r.buy)} · Sell ${fmt(r.sell)}` : 'Buy — · Sell —'}</span>
          </div>
        ))}
      </div>
      <p className="rates__note">{published ? 'Same rate at every branch. Set daily by head office.' : `Call ${phoneDisplay} for today's rate.`}</p>
    </div>
  );
}
