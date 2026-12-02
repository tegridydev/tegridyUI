import { defineComponent, node, label, button, clamp, requireUnique, content, type Content } from './core.ts';
export interface InspectorProps {
    items: readonly {
        key: string;
        title: string;
        detail: Content;
        status?: string;
    }[];
    selected?: string;
    width?: number;
    onSelect?: (key: string) => void;
    onResize?: (width: number) => void;
}
export const Inspector = defineComponent<InspectorProps>('inspector', (s, p) => {
    requireUnique(p.items.map(x => x.key));
    const d = s.document;
    const range = node(d, 'input');
    range.type = 'range';
    range.min = '30';
    range.max = '70';
    range.value = String(clamp(p.width ?? 42, 30, 70));
    const output = node(d, 'output', 'tg-muted', `${range.value}%`);
    const field = label(s, 'Detail pane width', range);
    field.append(output);
    const split = node(d, 'div', 'tg-split');
    split.style.setProperty('--tg-split', `${range.value}%`);
    const list = node(d, 'div', 'tg-stack tg-inspector-list');
    const detail = node(d, 'div', 'tg-inspector-detail');
    split.append(list, detail);
    s.root.classList.add('tg-stack');
    s.root.append(field, split);
    s.on(range, 'input', () => {
        split.style.setProperty('--tg-split', `${range.value}%`);
        output.value = `${range.value}%`;
        p.onResize?.(range.valueAsNumber);
    });
    const buttons: HTMLButtonElement[] = [], panels: HTMLElement[] = [];
    const select = (i: number, notify: boolean) => {
        buttons.forEach((b, j) => {
            b.setAttribute('aria-pressed', String(i === j));
            panels[j]!.hidden = i !== j;
        });
        if (notify && p.items[i])
            p.onSelect?.(p.items[i]!.key);
    };
    p.items.forEach((item, i) => {
        const b = button(s, item.title, () => select(i, true), 'tg-inspector-item');
        list.append(b);
        buttons.push(b);
        const panel = node(d, 'div', 'tg-stack');
        panel.append(node(d, 'h3', 'tg-heading', item.title));
        const body = node(d, 'div', 'tg-muted');
        panel.append(body);
        if (item.status)
            panel.append(node(d, 'span', 'tg-status', item.status));
        detail.append(panel);
        panels.push(panel);
        content(s, body, item.detail);
    });
    if (!p.items.length)
        detail.append(node(d, 'p', 'tg-muted', 'No resources'));
    else
        select(Math.max(0, p.items.findIndex(x => x.key === p.selected)), false);
});
export interface StepperProps {
    steps: readonly string[];
    completed?: number;
    onChange?: (completed: number) => void;
    nextLabel?: string;
}
export const Stepper = defineComponent<StepperProps>('stepper', (s, p) => {
    const d = s.document;
    let step = Math.floor(clamp(p.completed ?? 0, 0, p.steps.length));
    const list = node(d, 'ol', 'tg-steps');
    p.steps.forEach(x => list.append(node(d, 'li', '', x)));
    const progress = node(d, 'progress');
    progress.max = Math.max(1, p.steps.length);
    progress.setAttribute('aria-label', 'Execution progress');
    const status = node(d, 'span', 'tg-muted');
    status.setAttribute('role', 'status');
    const row = node(d, 'div', 'tg-row');
    const set = (n: number) => {
        step = n;
        draw();
        p.onChange?.(step);
    };
    const next = button(s, p.nextLabel ?? 'Run next step', () => set(Math.min(step + 1, p.steps.length)), 'primary');
    const reset = button(s, 'Reset', () => set(0));
    row.append(next, reset, status);
    s.root.classList.add('tg-stack');
    s.root.append(list, progress, row);
    function draw() {
        Array.from(list.children).forEach((el, i) => {
            (el as HTMLElement).dataset.state = i < step ? 'done' : i === step ? 'current' : 'pending';
            if (i === step)
                el.setAttribute('aria-current', 'step');
            else
                el.removeAttribute('aria-current');
        });
        progress.value = step;
        next.disabled = step >= p.steps.length;
        reset.disabled = step === 0;
        status.textContent = p.steps.length ? `${step} of ${p.steps.length} steps complete` : 'No steps configured';
    }
    draw();
});
export interface Column<T> {
    key: string;
    label: string;
    value: (row: T) => string | number;
    sortable?: boolean;
}
export interface TableProps<T> {
    label: string;
    rows: readonly T[];
    columns: readonly Column<T>[];
    filter?: {
        label: string;
        value: (row: T) => string;
    };
    emptyMessage?: string;
}
export function DataTable<T>(host: HTMLElement, props: TableProps<T>) {
    return defineComponent<TableProps<T>>('data-table', (s, p) => {
        requireUnique(p.columns.map(c => c.key));
        if (!p.columns.length)
            throw new Error('At least one column required');
        const d = s.document;
        const query = node(d, 'input', 'tg-input');
        query.placeholder = 'Search…';
        const filters = node(d, 'div', 'tg-row');
        const field = label(s, 'Search records', query);
        field.classList.add('tg-grow');
        filters.append(field);
        const select = node(d, 'select', 'tg-input');
        const options = p.filter ? [...new Set(p.rows.map(p.filter.value))].sort() : [];
        if (p.filter) {
            const all = node(d, 'option', '', 'All states');
            all.value = '';
            select.append(all);
            options.forEach((v, i) => {
                const opt = node(d, 'option', '', v);
                opt.value = String(i);
                select.append(opt);
            });
            filters.append(label(s, p.filter.label, select));
        }
        const region = node(d, 'div', 'tg-table-scroll');
        region.tabIndex = 0;
        region.setAttribute('role', 'region');
        region.setAttribute('aria-label', p.label);
        const table = node(d, 'table', 'tg-table');
        const head = node(d, 'thead');
        const tr = node(d, 'tr');
        const body = node(d, 'tbody');
        const count = node(d, 'p', 'tg-muted');
        count.setAttribute('role', 'status');
        let sort = -1, ascending = true;
        const headers = p.columns.map((col, i) => {
            const th = node(d, 'th');
            th.scope = 'col';
            if (col.sortable) {
                th.setAttribute('aria-sort', 'none');
                th.append(button(s, col.label + ' ↕', () => {
                    ascending = sort === i ? !ascending : true;
                    sort = i;
                    draw();
                }, 'ghost'));
            }
            else
                th.textContent = col.label;
            tr.append(th);
            return th;
        });
        head.append(tr);
        table.append(head, body);
        region.append(table);
        s.root.classList.add('tg-stack');
        s.root.append(filters, region, count);
        function draw() {
            const q = query.value.trim().toLowerCase();
            let rows = p.rows.filter(r => p.columns.some(c => String(c.value(r)).toLowerCase().includes(q)) && (!p.filter || select.value === '' || p.filter.value(r) === options[Number(select.value)]));
            const col = p.columns[sort];
            if (col)
                rows = [...rows].sort((a, b) => {
                    const x = col.value(a), y = col.value(b);
                    return (ascending ? 1 : -1) * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y)));
                });
            body.replaceChildren();
            for (const r of rows) {
                const row = node(d, 'tr');
                for (const col of p.columns)
                    row.append(node(d, 'td', '', String(col.value(r))));
                body.append(row);
            }
            if (!rows.length) {
                const row = node(d, 'tr');
                const td = node(d, 'td', 'tg-muted', p.emptyMessage ?? 'No matching records');
                td.colSpan = p.columns.length;
                row.append(td);
                body.append(row);
            }
            count.textContent = `${rows.length} of ${p.rows.length} records`;
            headers.forEach((th, i) => {
                if (p.columns[i]?.sortable)
                    th.setAttribute('aria-sort', sort === i ? (ascending ? 'ascending' : 'descending') : 'none');
            });
        }
        s.on(query, 'input', draw);
        s.on(select, 'change', draw);
        draw();
    })(host, props);
}
export interface ActivityMatrixProps {
    label: string;
    days: readonly {
        label: string;
        count: number;
    }[];
    columns?: number;
    onSelect?: (index: number) => void;
}
export const ActivityMatrix = defineComponent<ActivityMatrixProps>('activity-matrix', (s, p) => {
    const d = s.document, columns = Math.floor(clamp(p.columns ?? 7, 1, 14, 7));
    const matrix = node(d, 'div', 'tg-matrix');
    matrix.style.setProperty('--tg-columns', String(columns));
    matrix.setAttribute('role', 'group');
    matrix.setAttribute('aria-label', p.label);
    const readout = node(d, 'p', 'tg-muted', p.days.length ? 'Select a day to inspect activity.' : 'No activity');
    readout.setAttribute('role', 'status');
    const max = Math.max(1, ...p.days.map(x => Number.isFinite(x.count) ? Math.max(0, x.count) : 0));
    const buttons: HTMLButtonElement[] = [];
    let selected = -1;
    const choose = (i: number, notify: boolean) => {
        if (!p.days[i])
            return;
        const changed = selected !== i;
        selected = i;
        buttons.forEach((b, j) => {
            b.tabIndex = i === j ? 0 : -1;
            b.setAttribute('aria-pressed', String(i === j));
        });
        readout.textContent = `${p.days[i]!.label} · ${p.days[i]!.count} events`;
        if (notify && changed)
            p.onSelect?.(i);
    };
    p.days.forEach((day, i) => {
        const n = Number.isFinite(day.count) ? Math.max(0, day.count) : 0;
        const b = button(s, String(i + 1), () => choose(i, true), 'tg-cell');
        b.dataset.level = String(Math.ceil(n / max * 4));
        b.setAttribute('aria-label', `${day.label}, ${n} events`);
        buttons.push(b);
        matrix.append(b);
        s.on(b, 'focus', () => choose(i, true));
        s.on(b, 'keydown', e => {
            const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowDown' ? columns : e.key === 'ArrowUp' ? -columns : 0;
            const next = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : delta ? Math.min(buttons.length - 1, Math.max(0, i + delta)) : -1;
            if (next >= 0) {
                e.preventDefault();
                buttons[next]?.focus();
            }
        });
    });
    choose(0, false);
    s.root.classList.add('tg-stack');
    s.root.append(matrix, readout);
});
