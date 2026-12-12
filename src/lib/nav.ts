import { localize, type Locale } from '@/i18n/config';
import { getT } from '@/i18n/t';

export function mainNav(lang: Locale) {
  const t = getT(lang);
  return [
    { label: t('nav.rates'), href: '/rates/' },
    { label: t('nav.services'), href: '/services/' },
    { label: t('nav.products'), href: '/products/' },
    { label: t('nav.branches'), href: '/branches/' },
    { label: t('nav.business'), href: '/business/' },
    { label: t('nav.help'), href: '/help/' },
  ].map((l) => ({ ...l, href: localize(lang, l.href) }));
}

export function footerNav(lang: Locale) {
  const t = getT(lang);
  const L = (href: string) => localize(lang, href);
  return [
    {
      title: t('footer.services'),
      links: [
        { label: t('footer.exchange'), href: L('/services/exchange/') },
        { label: t('footer.yobal'), href: L('/services/yobal/') },
        { label: t('footer.payouts'), href: L('/services/partner-payouts/') },
        { label: t('nav.products'), href: L('/products/') },
        { label: t('footer.business'), href: L('/business/') },
      ],
    },
    {
      title: t('footer.company'),
      links: [
        { label: t('nav.about'), href: L('/about/') },
        { label: t('footer.careers'), href: L('/careers/') },
        { label: t('footer.news'), href: L('/news/') },
        { label: t('footer.safety'), href: L('/safety/') },
        { label: t('nav.contact'), href: L('/contact/') },
      ],
    },
  ];
}
