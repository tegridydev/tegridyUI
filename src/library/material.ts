import { defineComponent, node, label, button, clamp, content, type Content } from './core.ts';
export interface ComparatorProps {
    title: string;
    description: string;
    coverage?: number;
    onChange?: (coverage: number) => void;
}
export const MaterialComparator = defineComponent<ComparatorProps>('material-comparator', (s, p) => {
    const d = s.document, input = node(d, 'input');
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.value = String(clamp(p.coverage ?? 50, 0, 100));
    const out = node(d, 'output', 'tg-muted', `${input.value}%`);
    const field = label(s, 'Glass coverage', input);
    field.append(out);
    const scene = node(d, 'div', 'tg-comparison');
    const surface = (glass: boolean) => {
        const el = node(d, 'div', `tg-compare-panel ${glass ? 'frosted' : ''}`);
        el.append(node(d, 'small', 'tg-muted', glass ? 'Frosted surface' : 'Solid surface'), node(d, 'h3', 'tg-heading', p.title), node(d, 'p', '', p.description));
        return el;
    };
    const overlay = node(d, 'div', 'tg-compare-overlay');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.append(surface(true));
    scene.append(surface(false), overlay);
    const marker = node(d, 'div', 'tg-compare-marker');
    marker.setAttribute('aria-hidden', 'true');
    scene.append(marker);
    const draw = () => {
        out.value = `${input.value}%`;
        scene.style.setProperty('--tg-coverage', `${input.value}%`);
    };
    draw();
    s.on(input, 'input', () => {
        draw();
        p.onChange?.(input.valueAsNumber);
    });
    s.root.classList.add('tg-stack');
    s.root.append(field, scene);
});
export type Density = 'compact' | 'balanced' | 'comfortable';
export interface DensityProps {
    rows: readonly {
        label: string;
        detail: string;
    }[];
    density?: Density;
    onChange?: (density: Density) => void;
}
export const DensityList = defineComponent<DensityProps>('density-list', (s, p) => {
    const d = s.document;
    const controls = node(d, 'div', 'tg-segments');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Row density');
    const list = node(d, 'div', 'tg-density');
    const values: Density[] = ['compact', 'balanced', 'comfortable'];
    const buttons: HTMLButtonElement[] = [];
    const select = (v: Density, notify: boolean) => {
        list.dataset.density = v;
        buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(values[i] === v)));
        if (notify)
            p.onChange?.(v);
    };
    values.forEach(v => {
        const b = button(s, v[0]!.toUpperCase() + v.slice(1), () => select(v, true), 'ghost');
        buttons.push(b);
        controls.append(b);
    });
    p.rows.forEach(r => {
        const row = node(d, 'div', 'tg-row tg-density-row');
        row.append(node(d, 'span', 'tg-grow', r.label), node(d, 'span', 'tg-muted', r.detail));
        list.append(row);
    });
    select(values.includes(p.density ?? 'balanced') ? p.density ?? 'balanced' : 'balanced', false);
    s.root.classList.add('tg-stack');
    s.root.append(controls, list);
});
export type State = 'ready' | 'loading' | 'empty' | 'error';
export interface StateProps {
    state: State;
    title: string;
    description: string;
    action?: {
        label: string;
        run: () => void;
    };
    body?: Content;
}
export const StateView = defineComponent<StateProps>('state-view', (s, p) => {
    const d = s.document;
    s.root.classList.add('tg-state', 'tg-stack');
    s.root.dataset.state = p.state;
    s.root.setAttribute('role', 'status');
    s.root.setAttribute('aria-busy', String(p.state === 'loading'));
    s.root.append(node(d, 'h3', 'tg-heading', p.title), node(d, 'p', 'tg-muted', p.description));
    if (p.state === 'loading')
        for (let i = 0; i < 3; i++) {
            const line = node(d, 'div', 'tg-skeleton');
            line.style.width = `${90 - i * 16}%`;
            line.setAttribute('aria-hidden', 'true');
            s.root.append(line);
        }
    if (p.body !== undefined)
        content(s, s.root, p.body);
    if (p.action)
        s.root.append(button(s, p.action.label, p.action.run));
});
