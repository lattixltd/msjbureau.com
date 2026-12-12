import { DropdownMenu } from 'radix-ui';

export type LanguageOption = { code: string; label: string; htmlLang: string; href: string; current: boolean };
type Props = { languages: LanguageOption[]; label: string };

/** Header language dropdown (Radix DropdownMenu). Each item is a link to the same page in that language. */
export default function LanguagePicker({ languages, label }: Props) {
  const current = languages.find((l) => l.current) ?? languages[0];
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className="ui-dropdown-trigger" aria-label={`${label}: ${current.label}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
        <span className="ui-dropdown-trigger-label">{current.label}</span>
        <span className="ui-dropdown-trigger-code">{current.code}</span>
        <svg className="ui-dropdown-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="ui-dropdown-content" align="end" sideOffset={8}>
          <DropdownMenu.Label className="ui-dropdown-label">{label}</DropdownMenu.Label>
          {languages.map((l) => (
            <DropdownMenu.Item key={l.href} asChild className="ui-dropdown-item">
              <a href={l.href} hrefLang={l.htmlLang} lang={l.htmlLang} aria-current={l.current ? 'true' : undefined}>
                <span>{l.label}</span>
                {l.current && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                )}
              </a>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
