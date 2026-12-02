import { themeCSS as baseThemeCSS, themes, type ThemeId } from '../design/themes.ts';
/** Separate attribute namespace prevents the library from restyling a host app's themes. */
export function themeCSS(): string {
    return baseThemeCSS().replaceAll('[data-theme=', '[data-tg-theme=');
}
export function applyTheme(host: HTMLElement, theme: ThemeId): void {
    if (!Object.hasOwn(themes, theme))
        throw new Error(`Unknown theme: ${theme}`);
    host.dataset.tgTheme = theme;
}
