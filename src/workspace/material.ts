/** Shared, deterministic appearance tokens: live DOM and CSS export use the same map. */
import { themes, type ThemeId } from '../design/themes.ts';
export interface Appearance {
    theme: string;
    transparency: number;
    aura: boolean;
    opaque: boolean;
    compact: boolean;
    blur: number;
    auraStrength: number;
}
export const materialDefaults = { transparency: 100, blur: 12, auraStrength: 0, aura: false, opaque: false, compact: false } as const;
export function boundedInteger(value: unknown, min: number, max: number, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(max, Math.round(value))) : fallback;
}
export function appearanceTokens(p: Appearance, reduced = false): Record<string, string> {
    const theme = Object.hasOwn(themes, p.theme) ? themes[p.theme as ThemeId] : themes.tegridy;
    const solid = p.opaque || reduced;
    const alpha = solid ? 1 : 1 - boundedInteger(p.transparency, 0, 100, materialDefaults.transparency) / 100;
    const strength = p.aura ? boundedInteger(p.auraStrength, 0, 100, materialDefaults.auraStrength) / 100 : 0;
    const { name: _name, light, onAccent, ...palette } = theme;
    const vars: Record<string, string> = { 'color-scheme': light ? 'light' : 'dark', '--on-accent': onAccent, '--accent-text': light ? theme.text : theme.accent, '--chart-accent': light ? theme.blue : theme.accent };
    for (const [key, value] of Object.entries(palette))
        vars[`--${key}`] = value;
    for (const key of ['surface', 'base', 'raised', 'accent', 'blue', 'teal'] as const)
        vars[`--ws-rgb-${key}`] = [1, 3, 5].map(i => parseInt(theme[key].slice(i, i + 2), 16)).join(', ');
    const n = (x: number) => String(Math.round(x * 10000) / 10000);
    vars['--ws-alpha'] = n(alpha);
    // Window opacity is literal. Secondary surfaces are less dense, so the backdrop is not hidden by repeated tints.
    for (const amount of [8, 12, 22, 24, 26, 45, 55, 58, 62, 64, 72, 95, 100])
        vars[`--ws-opacity-${amount}`] = n(solid ? 1 : amount / 100 * alpha);
    vars['--ws-blur'] = `${solid ? 0 : boundedInteger(p.blur, 0, 32, 12)}px`;
    vars['--ws-filter'] = solid || p.blur === 0 ? 'none' : `blur(${vars['--ws-blur']})`;
    vars['--ws-aura-primary'] = n(strength * (light ? .5 : .72));
    vars['--ws-aura-secondary'] = n(strength * (light ? .38 : .64));
    vars['--ws-aura-tertiary'] = n(strength * (light ? .25 : .50));
    vars['--ws-backdrop-line'] = n(strength * (light ? .10 : .14));
    vars['--ws-backdrop-highlight'] = n(strength * (light ? .15 : .23));
    vars['--ws-panel-padding'] = p.compact ? '10px' : '14px';
    vars['--ws-item-padding'] = p.compact ? '5px' : '10px';
    vars['--ws-item-gap'] = p.compact ? '4px' : '16px';
    vars['--ws-nav-padding'] = p.compact ? '4px 8px' : '8px 10px';
    return vars;
}
export function appearanceCSS(p: Appearance, reduced = false): string {
    const declarations = (tokens: Record<string, string>) => Object.entries(tokens).map(([k, v]) => `  ${k}: ${v};`).join('\n');
    // Snapshot follows system reduced-transparency preferences on the importing device too.
    return `/* TegridyUI workspace appearance · ${Object.hasOwn(themes, p.theme) ? p.theme : 'tegridy'}\n * Append after the workspace stylesheet. Apply .ws-shell to the workspace root.\n * Transparency ${p.transparency}%, blur ${p.blur}px, aura ${p.aura ? p.auraStrength : 0}%, opaque ${p.opaque}.\n * Includes effective material values at export time${reduced ? ' (system reduced transparency active)' : ''}.\n */\n.ws-shell, .ws-shell[data-theme] {\n${declarations(appearanceTokens(p, reduced))}\n}\n\n@media (prefers-reduced-transparency: reduce) {\n  .ws-shell, .ws-shell[data-theme] {\n${declarations(appearanceTokens(p, true)).split('\n').map(x => '  ' + x).join('\n')}\n  }\n}\n`;
}
