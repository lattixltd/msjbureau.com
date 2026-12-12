/**
 * Class-name builders for the shared UI layer (src/styles/ui.css).
 * Used by both Astro components and React islands so every button, badge or
 * toggle on the site is built the same way — like Radix Themes' props, but as plain CSS.
 */
export type UIColor = 'accent' | 'amber' | 'green' | 'gray' | 'tomato' | 'white' | 'blue';
export type UISize = 1 | 2 | 3;

const cx = (...parts: (string | false | undefined | null)[]) => parts.filter(Boolean).join(' ');
const color = (c?: UIColor) => (c && c !== 'accent' ? `ui-${c}` : undefined);
const size = (s?: UISize) => (s && s !== 3 ? `ui-size-${s}` : undefined);

export type ButtonOptions = { variant?: 'solid' | 'soft' | 'outline' | 'ghost'; color?: UIColor; size?: UISize; className?: string };
export const button = ({ variant = 'solid', color: c, size: s, className }: ButtonOptions = {}) =>
  cx('ui-button', variant !== 'solid' && `ui-${variant}`, color(c), size(s), className);

export type BadgeOptions = { variant?: 'soft' | 'solid' | 'caps' | 'square' | 'plain'; color?: UIColor; className?: string };
export const badge = ({ variant = 'soft', color: c, className }: BadgeOptions = {}) =>
  cx('ui-badge', variant !== 'soft' && `ui-${variant}`, color(c), className);

export const card = ({ variant, padded, className }: { variant?: 'surface' | 'solid'; padded?: boolean; className?: string } = {}) =>
  cx('ui-card', variant && `ui-${variant}`, padded && 'ui-padded', className);

export const callout = ({ variant, color: c, className }: { variant?: 'soft' | 'solid' | 'surface'; color?: UIColor; className?: string } = {}) =>
  cx('ui-callout', variant && variant !== 'soft' && `ui-${variant}`, color(c), className);

export const toggle = (className?: string) => cx('ui-toggle', className);
export const textField = (s?: UISize, className?: string) => cx('ui-text-field', s === 3 && 'ui-size-3', className);
export const selectTrigger = (s?: UISize, className?: string) => cx('ui-select-trigger', s === 3 && 'ui-size-3', className);
export const link = (c?: UIColor, className?: string) => cx('ui-link', color(c), className);

/** Tone used in content files (services) mapped to a badge colour. */
export const toneColor = (tone: 'blue' | 'amber' | 'green'): UIColor => (tone === 'blue' ? 'accent' : tone);
