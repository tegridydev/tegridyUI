import { brand, githubLink } from '../design/brand.ts';
/** Workspace views composed from the public tegridyUI component API. */
import { defineComponent, node, Stack, Row, Grid, Panel, Surface, Button, Switch, TextInput, Select, Range, Inspector, Stepper, DataTable, TokenInput, Tabs, Disclosure, ActivityMatrix, MaterialComparator, DensityList, StateView, type Content, type Component } from '../library/index.ts';
import type { Appearance } from './material.ts';
import { publicSource, type Entry } from './data.ts';
export type View = 'overview' | 'activity' | 'tasks' | 'settings';
export type Task = {
    id: number;
    title: string;
    done: boolean;
};
export type Activity = {
    text: string;
    time: Date;
};
export type Preferences = Appearance & {
    view: 'grid' | 'list';
    note: string;
    labels: string[];
};
export interface PageProps {
    view: View;
    tree: Entry;
    tasks: readonly Task[];
    activity: readonly Activity[];
    prefs: Preferences;
    themes: readonly string[];
    completed: number;
    navigate: (view: 'files' | View) => void;
    openFolder: (entry: Entry) => void;
    setPreference: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
    exportCSS: () => string;
    setStep: (completed: number) => void;
    addTask: (title: string) => boolean;
    toggleTask: (id: number, done: boolean) => void;
    removeTask: (id: number) => void;
    clearActivity: () => void;
    reset: () => void;
}
/** Typed composition helper: ownership always belongs to the parent scope. */
function use<P>(component: Component<P>, props: P): Content { return (s, h) => { s.mount(h, component, props); }; }
const panel = (title: string, children: readonly Content[], description?: string): Content => use(Panel, { title, description, material: 'glass', children });
const title = (label: string, value: string, detail: string): Content => (s, h) => { const n = node(s.document, 'div', 'ws-kpi'); if (label)
    n.append(node(s.document, 'span', 'ws-kpi-label', label)); n.append(node(s.document, 'strong', 'ws-kpi-value', value), node(s.document, 'span', 'tg-muted', detail)); h.append(n); };
const rows = (items: readonly Activity[]) => items.map(a => ({ label: a.text, detail: a.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }));
const steps = ['Explore a repository', 'Inspect a dataset', 'Export a theme'];
function countTree(tree: Entry) { let folders = 0, documents = 0, repositories = 0, datasets = 0, articles = 0; function visit(e: Entry) { if (e.kind === 'folder') {
    folders++;
    e.children?.forEach(visit);
}
else
    { documents++; if (e.type === 'Repository') repositories++; if (e.type === 'Dataset') datasets++; if (e.type === 'Article') articles++; } } tree.children?.forEach(visit); return { folders, documents, repositories, datasets, articles }; }
function dayKey(date: Date) { return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`; }
function days(activity: readonly Activity[]) { const counts = new Map<string, number>(); for (const a of activity) {
    const k = dayKey(a.time);
    counts.set(k, (counts.get(k) ?? 0) + 1);
} return Array.from({ length: 14 }, (_, i) => { const day = new Date(); day.setDate(day.getDate() - 13 + i); return { label: day.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }), count: counts.get(dayKey(day)) ?? 0 }; }); }
function overview(p: PageProps): Content[] {
    const { repositories, datasets, articles } = countTree(p.tree);
    const folderItems = (p.tree.children ?? []).filter(e => e.kind === 'folder');
    return [panel('tegridydev', ['Open source development, independent research and nerdstuff.', (s, h) => { const row = node(s.document, 'div', 'ws-profile-links'); for (const e of p.tree.children?.find(x => x.name === 'Links')?.children ?? []) { const a = publicSource(s.document, e, e.name + ' ↗'); if (a) row.append(a); } h.append(row); }]), use(Grid, { minWidth: 145, gap: 8, children: [panel('Repositories', [title('', String(repositories), 'In this catalogue')]), panel('Datasets', [title('', String(datasets), 'Hugging Face')]), panel('Articles', [title('', String(articles), 'Selected writing')])] }),
        use(Row, { justify: 'between', children: [use(Row, { gap: 8, children: [use(Button, { label: 'Open files', variant: 'primary', onClick: () => p.navigate('files') }), use(Button, { label: 'View tasks', onClick: () => p.navigate('tasks') })] }), use(Button, { label: 'Activity history', variant: 'ghost', onClick: () => p.navigate('activity') })] }),
        use(Grid, { minWidth: 300, gap: 12, children: [
                use(Stack, { gap: 12, children: [panel('Workspace resources', [use(Tabs, { label: 'Workspace resources', items: [{ key: 'summary', label: 'Summary', body: use(Stack, { gap: 8, children: [`${folderItems.length} top-level locations`, use(Row, { gap: 8, children: folderItems.map(entry => use(Button, { label: entry.name, variant: 'secondary', onClick: () => p.openFolder(entry) })) })] }) }, { key: 'folders', label: 'Locations', body: use(Inspector, { items: folderItems.map((entry, i) => ({ key: String(i), title: entry.name, status: 'Resource collection', detail: use(Stack, { gap: 8, children: [`${entry.children?.length ?? 0} items`, use(Button, { label: 'Open location', onClick: () => p.openFolder(entry) })] }) })), width: 46 }) }, { key: 'labels', label: 'Labels', body: use(TokenInput, { label: 'Workspace label', values: p.prefs.labels, onChange: values => p.setPreference('labels', [...values]) }) }] })]),
                        panel('Recent activity', [...(p.activity.length ? [use(DensityList, { rows: rows(p.activity.slice(0, 5)), density: 'compact' })] : [use(StateView, { state: 'empty', title: 'No activity yet', description: 'Workspace events appear here.' })])])] }),
                use(Stack, { gap: 12, children: [panel('Try the workspace', [use(Stepper, { steps, completed: p.completed, nextLabel: 'Complete next step', onChange: p.setStep }), use(StateView, { state: 'ready', title: 'Local workspace ready', description: 'A local demo checklist, not a report of completed research.' })]),
                        panel('Activity over time', [use(ActivityMatrix, { label: 'Last 14 days of recorded session activity', days: days(p.activity), columns: 7 })], 'Session history · last 14 calendar days')] })
            ] })];
}
function activity(p: PageProps): Content[] { return [use(Grid, { minWidth: 280, children: [panel('Activity matrix', [use(ActivityMatrix, { label: 'Last 14 days', days: days(p.activity), columns: 7 })], 'Recorded session events only'), panel('Recent changes', [use(DensityList, { rows: rows(p.activity.slice(0, 5)), density: 'balanced' })])] }), panel('Event history', [use(DataTable<Activity>, { label: 'Workspace events', rows: p.activity, columns: [{ key: 'event', label: 'Event', value: a => a.text, sortable: true }, { key: 'time', label: 'Time', value: a => a.time.toLocaleString('en-AU'), sortable: true }], emptyMessage: 'No recorded events.' }), use(Row, { justify: 'end', children: [use(Button, { label: 'Clear activity', variant: 'danger', disabled: !p.activity.length, onClick: p.clearActivity })] })])]; }
function tasks(p: PageProps): Content[] { return [panel('Create task', [(s, h) => { let value = ''; const field = s.mount(h, TextInput, { label: 'New task', placeholder: 'What needs doing?', onChange: v => value = v }); const add = () => { p.addTask(value); }; s.mount(h, Button, { label: 'Add task', variant: 'primary', onClick: add }); s.on(field.element, 'keydown', e => { if (e.key === 'Enter') {
            e.preventDefault();
            add();
        } }); }]), panel('Local checklist', p.tasks.length ? p.tasks.map(t => use(Row, { align: 'center', justify: 'between', children: [use(Switch, { label: t.title, checked: t.done, onChange: v => p.toggleTask(t.id, v) }), use(Button, { label: `Remove ${t.title}`, variant: 'ghost', onClick: () => p.removeTask(t.id) })] })) : [use(StateView, { state: 'empty', title: 'No tasks', description: 'Create a task to start your checklist.' })])]; }
/** The exporter reads current preferences on demand, not a stale render snapshot. */
function cssExporter(p: PageProps): Content {
    return (s, h) => {
        const d = s.document;
        const output = node(d, 'textarea', 'ws-css-output');
        output.readOnly = true;
        output.rows = 6;
        output.spellcheck = false;
        output.setAttribute('aria-label', 'Current appearance CSS');
        output.value = p.exportCSS();
        const status = node(d, 'p', 'tg-muted ws-export-status', 'Live theme tokens. Append to the workspace stylesheet, or download the complete stylesheet.');
        status.setAttribute('role', 'status');
        const actions = node(d, 'div', 'tg-row ws-export-actions');
        h.append(actions, output, status);
        const fullCSS = () => `${d.querySelector<HTMLStyleElement>('#workspace-styles')?.textContent ?? ''}\n\n${p.exportCSS()}`;
        const download = (full: boolean) => {
            const url = URL.createObjectURL(new Blob([full ? fullCSS() : p.exportCSS()], { type: 'text/css;charset=utf-8' }));
            const anchor = node(d, 'a');
            anchor.href = url;
            anchor.download = full ? 'tegridyui-workspace.css' : 'tegridyui-theme.css';
            d.body.append(anchor);
            anchor.click();
            anchor.remove();
            const timer = setTimeout(() => URL.revokeObjectURL(url), 1000);
            s.cleanup(() => { clearTimeout(timer); URL.revokeObjectURL(url); });
            status.textContent = 'CSS download requested.';
        };
        s.mount(actions, Button, { label: 'Copy theme CSS', variant: 'primary', onClick: () => { const text = p.exportCSS(); output.value = text; const copy = () => { output.focus(); output.select(); try {
                if (d.execCommand('copy')) {
                    status.textContent = 'Theme CSS copied.';
                    return;
                }
            }
            catch { /* selection fallback */ } status.textContent = 'CSS selected. Press Ctrl/Cmd+C to copy.'; }; const clipboard = d.defaultView?.navigator.clipboard; if (clipboard)
                void clipboard.writeText(text).then(() => { status.textContent = 'Theme CSS copied.'; }, copy);
            else
                copy(); } });
        s.mount(actions, Button, { label: 'Download theme CSS', onClick: () => download(false) });
        s.mount(actions, Button, { label: 'Download full stylesheet', onClick: () => download(true) });
    };
}
function materialRange(label: string, max: number, value: number, onChange: (value: number) => void, glass = false, unit = '%'): Content {
    return (s, h) => {
        const range = s.mount(h, Range, { label, min: 0, max, value, step: 1, formatValue: v => `${v}${unit}`, onChange });
        if (glass)
            range.element.querySelector('input')!.dataset.materialControl = 'glass';
    };
}
function settings(p: PageProps): Content[] {
    return [use(Grid, { minWidth: 300, children: [
                panel('Appearance', [
                    use(Select, { label: 'Colour theme', options: p.themes.map(v => ({ value: v, label: v[0]!.toUpperCase() + v.slice(1) })), value: p.prefs.theme, onChange: v => p.setPreference('theme', v) }),
                    materialRange('Surface transparency (%)', 100, p.prefs.transparency, v => p.setPreference('transparency', v), true),
                    (s, h) => { h.append(node(s.document, 'p', 'ws-transparency-status')); },
                    materialRange('Backdrop blur (px)', 32, p.prefs.blur, v => p.setPreference('blur', v), true, ' px'),
                    materialRange('Aura intensity (%)', 100, p.prefs.auraStrength, v => p.setPreference('auraStrength', v)),
                    use(Switch, { label: 'Ambient auras', checked: p.prefs.aura, onChange: v => p.setPreference('aura', v) }),
                    use(Switch, { label: 'Opaque surfaces', checked: p.prefs.opaque, onChange: v => p.setPreference('opaque', v) }),
                    use(Switch, { label: 'Compact density', checked: p.prefs.compact, onChange: v => p.setPreference('compact', v) }),
                    use(Button, { label: 'Reset appearance', onClick: p.reset })
                ]),
                use(Stack, { gap: 12, children: [panel('Material preview', [
                            use(MaterialComparator, { title: 'Workspace surface', description: 'Same live tint and blur as the window.', coverage: 50 }),
                            (s, h) => { const legend = node(s.document, 'div', 'ws-material-legend'); legend.append(node(s.document, 'span', '', 'Glass · adjustable'), node(s.document, 'span', '', 'Solid · 100% tint')); h.append(legend); },
                            (s, h) => { h.append(node(s.document, 'p', 'tg-muted', 'Transparency reveals the application backdrop, not your desktop. At 100%, window tint is removed entirely. Blur softens the backdrop without fading text.')); }
                        ], 'Move the divider to compare glass and solid.'), panel('CSS export', [cssExporter(p)], 'Export the exact current palette and material settings.')] })
            ] }),
        panel('Workspace preferences', [use(Disclosure, { items: [{ title: 'Local storage', body: 'Appearance, labels and quick notes are saved where browser storage is available. File and task changes are session-only.', open: true }, { title: 'Accessibility', body: 'Keyboard navigation, visible focus states and system reduced-motion and reduced-transparency preferences are supported.' }, { title: 'Privacy and data', body: 'This is an offline public resource catalogue. Source links open the original sites. Local edits do not modify remote repositories or datasets.' }] })]), panel('About TegridyUI', [(s, h) => { const info = node(s.document, 'p', 'tg-muted', `${brand.name} v${brand.version} · TypeScript · Bun · Zero runtime dependencies`); const links = node(s.document, 'div', 'ws-about-links'); links.innerHTML = githubLink; h.append(info, links); }], 'A small TypeScript UI library by tegridydev.')];
}
export const WorkspacePage = defineComponent<PageProps>('workspace-page', (s, p) => {
    const heading = node(s.document, 'header', 'ws-page-heading');
    const names = { overview: 'Overview', activity: 'Activity', tasks: 'Tasks', settings: 'Settings' };
    heading.append(node(s.document, 'div', 'ws-eyebrow', 'TEGRIDYUI / WORKSPACE'), node(s.document, 'h1', '', names[p.view]), node(s.document, 'p', 'tg-muted', p.view === 'settings' ? 'Personalise the workspace material and layout.' : 'tegridydev · curated public resources'));
    s.root.append(heading);
    const content = p.view === 'overview' ? overview(p) : p.view === 'activity' ? activity(p) : p.view === 'tasks' ? tasks(p) : settings(p);
    s.mount(s.root, Surface, { aura: 0, opacity: 85, blur: 0, children: [use(Stack, { gap: 12, children: content })] });
});
