/** Props that React islands need for a language (they can't read the dictionary themselves). */
import { FINDER_LABELS } from '@/components/react/BranchFinder';
import { RATES_LABELS } from '@/components/react/RatesCard';
import { localize, type Locale } from './config';
import { hoursLabels, pickT } from './t';

export const finderI18n = (lang: Locale) => ({
  labels: pickT(lang, FINDER_LABELS),
  hoursLabels: hoursLabels(lang),
  branchesHref: localize(lang, '/branches/'),
});

export const ratesI18n = (lang: Locale) => ({ labels: pickT(lang, RATES_LABELS) });
