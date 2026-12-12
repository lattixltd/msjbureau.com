import { Accordion } from 'radix-ui';

type Props = { items: { id: string; question: string; answer: string }[]; variant?: 'boxed' | 'compact' };

export default function Faq({ items, variant = 'boxed' }: Props) {
  return (
    <Accordion.Root type="single" collapsible className={`ui-accordion ${variant === 'boxed' ? 'ui-boxed' : 'ui-size-2'}`}>
      {items.map((f) => (
        <Accordion.Item key={f.id} value={f.id} className="ui-accordion-item">
          <Accordion.Header className="ui-accordion-header">
            <Accordion.Trigger className="ui-accordion-trigger">
              <span>{f.question}</span>
              <svg className="ui-accordion-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="ui-accordion-content">
            <p>{f.answer}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
