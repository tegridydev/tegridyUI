import { defineComponent, content, node, clamp, type Content } from './core.ts';
import { type ThemeId } from '../design/themes.ts';
import { applyTheme } from './theme.ts';
export type Space = 4 | 8 | 12 | 16 | 20 | 24 | 32;
export interface LayoutProps {
    children: readonly Content[];
    gap?: Space;
}
export interface RowProps extends LayoutProps {
    align?: 'start' | 'center' | 'end' | 'stretch';
    justify?: 'start' | 'between' | 'end';
}
export interface GridProps extends LayoutProps {
    minWidth?: number;
}
export interface PanelProps {
    title?: string;
    description?: string;
    material?: 'solid' | 'glass' | 'flat';
    children: readonly Content[];
}
export interface SurfaceProps extends LayoutProps {
    theme?: ThemeId;
    aura?: number;
    opacity?: number;
    blur?: number;
}
function gap(el: HTMLElement, value: Space = 12) {
    el.style.setProperty('--tg-gap', `${clamp(value, 4, 32, 12)}px`);
}
export const Stack = defineComponent<LayoutProps>('stack', (s, p) => {
    s.root.classList.add('tg-stack');
    gap(s.root, p.gap);
    p.children.forEach(x => content(s, s.root, x));
});
export const Row = defineComponent<RowProps>('row', (s, p) => {
    s.root.classList.add('tg-row');
    gap(s.root, p.gap);
    s.root.dataset.align = p.align ?? 'center';
    s.root.dataset.justify = p.justify ?? 'start';
    p.children.forEach(x => content(s, s.root, x));
});
export const Grid = defineComponent<GridProps>('grid', (s, p) => {
    s.root.classList.add('tg-grid');
    gap(s.root, p.gap);
    s.root.style.setProperty('--tg-min', `${clamp(p.minWidth ?? 220, 100, 640, 220)}px`);
    p.children.forEach(x => content(s, s.root, x));
});
export const Panel = defineComponent<PanelProps>('panel', (s, p) => {
    s.root.classList.add('tg-panel', 'tg-stack');
    s.root.dataset.material = p.material ?? 'solid';
    if (p.title)
        s.root.append(node(s.document, 'h3', 'tg-heading', p.title));
    if (p.description)
        s.root.append(node(s.document, 'p', 'tg-muted', p.description));
    p.children.forEach(x => content(s, s.root, x));
});
export const Surface = defineComponent<SurfaceProps>('surface', (s, p) => {
    s.root.classList.add('tg-surface', 'tg-stack');
    if (p.theme)
        applyTheme(s.root, p.theme);
    gap(s.root, p.gap);
    s.root.style.setProperty('--tg-aura', `${clamp(p.aura ?? 18, 0, 45)}%`);
    s.root.style.setProperty('--tg-opacity', `${clamp(p.opacity ?? 85, 55, 100)}%`);
    s.root.style.setProperty('--tg-blur', `${clamp(p.blur ?? 12, 0, 24)}px`);
    p.children.forEach(x => content(s, s.root, x));
});
