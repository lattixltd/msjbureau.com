import { Dialog, VisuallyHidden } from 'radix-ui';
import { button } from '@/lib/ui';

type Props = { links: { label: string; href: string }[]; phone: string; phoneDisplay: string; whatsappHref: string };

export default function MobileNav({ links, phone, phoneDisplay, whatsappHref }: Props) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="ui-icon-button" aria-label="Open menu">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="ui-dialog-overlay" />
        <Dialog.Content className="ui-sheet">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Dialog.Title className="ui-dialog-title">Menu</Dialog.Title>
            <VisuallyHidden.Root>
              <Dialog.Description>Site navigation</Dialog.Description>
            </VisuallyHidden.Root>
            <Dialog.Close className="ui-icon-button ui-size-2" aria-label="Close menu">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </Dialog.Close>
          </div>
          <nav className="ui-sheet-nav" aria-label="Main">
            {[...links, { label: 'About MSJ', href: '/about/' }, { label: 'Contact', href: '/contact/' }].map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
            <a className={button({ color: 'amber' })} href="/branches/">Find a branch</a>
            <a className={button({ variant: 'outline', color: 'gray' })} href={`tel:${phone}`}>Call {phoneDisplay}</a>
            <a className={button({ variant: 'outline', color: 'gray' })} href={whatsappHref} target="_blank" rel="noopener">WhatsApp us</a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
