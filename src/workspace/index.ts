import { defineComponent, type ComponentHandle } from '../library/core.ts';
import { markup } from './markup.ts';
import { tree as seed, themes, icons, publicSource, type Entry } from './data.ts';
import { appearanceTokens, appearanceCSS, boundedInteger, materialDefaults } from './material.ts';
import { WorkspacePage, type PageProps, type Preferences, type Task } from './pages.ts';
type Section = 'files' | 'overview' | 'activity' | 'tasks' | 'settings';
const defaults: Preferences = { theme: 'tegridy', view: 'grid', note: '', ...materialDefaults, labels: ['open source', 'AI research'] };
const storageKey = 'tegridy.workspace.preferences.v2';
function loadPrefs(): Preferences {
    try {
        const saved = localStorage.getItem(storageKey);
        const v = JSON.parse(saved ?? localStorage.getItem('tegridy.workspace.preferences.v1') ?? '{}');
        // One-time appearance migration; keep notes, labels and view mode.
        if (!saved)
            Object.assign(v, materialDefaults, { theme: defaults.theme });
        return { theme: themes.includes(v.theme) ? v.theme : defaults.theme, aura: typeof v.aura === 'boolean' ? v.aura : defaults.aura, opaque: v.opaque === true, compact: v.compact === true, view: v.view === 'list' ? 'list' : 'grid', note: typeof v.note === 'string' ? v.note.slice(0, 500) : '', transparency: boundedInteger(v.transparency, 0, 100, defaults.transparency), blur: boundedInteger(v.blur, 0, 32, 12), auraStrength: boundedInteger(v.auraStrength, 0, 100, defaults.auraStrength), labels: Array.isArray(v.labels) ? [...new Set<string>(v.labels.filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0 && x.trim().length <= 24).map((x: string) => x.trim().toLowerCase()))].slice(0, 8) : [...defaults.labels] };
    }
    catch {
        return { ...defaults };
    }
}
export const Workspace = defineComponent<Record<string, never>>('workspace', s => {
    const d = s.document, root = s.root;
    root.classList.add('ws-shell');
    root.innerHTML = markup; // Only trusted, static markup.
    const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!;
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => { const x = d.createElement(tag); x.className = cls; x.textContent = text; return x; };
    const btn = (text: string, action: string) => { const b = el('button', '', text); b.type = 'button'; b.dataset.action = action; return b; };
    const tree: Entry = structuredClone(seed);
    const datasets = tree.children?.find(x => x.name === 'Datasets');
    const prefs = loadPrefs();
    let path: Entry[] = [tree], selected = tree, section: Section = 'files', query = '', serial = 3, inspectorChoice: 'auto' | 'shown' | 'hidden' = 'auto';
    let tasks: Task[] = [{ id: 1, title: 'Explore agentic-pipeline', done: false }, { id: 2, title: 'Read the dataset guide', done: false }, { id: 3, title: 'Try a custom UI theme', done: false }];
    let activity = [{ text: 'Workspace opened', time: new Date() }];
    let pageHandle: ComponentHandle<PageProps> | undefined, completed = 0;
    s.cleanup(() => pageHandle?.destroy());
    let toastTimer: ReturnType<typeof setTimeout> | undefined;
    let submit: ((form: HTMLFormElement) => string | void) | undefined;
    const main = root.querySelector<HTMLElement>('.main')!, search = $<HTMLInputElement>('searchInput'), select = $<HTMLSelectElement>('themeSelect'), dialog = $<HTMLDialogElement>('dialog'), note = $<HTMLInputElement>('noteInput');
    const files = $('items'), page = $('page'), nav = $('navList'), trail = $('breadcrumbs');
    const current = () => path[path.length - 1]!;
    const children = () => current().children ?? (current().children = []);
    const save = () => { try {
        localStorage.setItem(storageKey, JSON.stringify(prefs));
    }
    catch { /* private or file-origin storage may be unavailable */ } };
    function message(text: string) { const toast = $('toast'); toast.textContent = text; toast.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { toast.hidden = true; }, 2600); }
    s.cleanup(() => clearTimeout(toastTimer));
    const log = (text: string) => { activity.unshift({ text, time: new Date() }); activity = activity.slice(0, 100); message(text); };
    const reducedTransparency = d.defaultView?.matchMedia('(prefers-reduced-transparency: reduce)');
    function applyMaterial() {
        const reduced = !!reducedTransparency?.matches;
        const solid = prefs.opaque || reduced;
        root.dataset.materialSolid = String(solid);
        for (const [key, value] of Object.entries(appearanceTokens(prefs, reduced)))
            root.style.setProperty(key, value);
        const status = root.querySelector<HTMLElement>('.ws-transparency-status');
        root.querySelectorAll<HTMLInputElement>('.page input[data-material-control="glass"]').forEach(input => input.disabled = solid);
        if (status)
            status.textContent = reduced ? 'System reduced transparency is enabled. Glass controls are unavailable.' : prefs.opaque ? 'Opaque mode is enabled. Turn it off to adjust glass.' : `Window: ${prefs.transparency}% transparent · ${100 - prefs.transparency}% tint · ${prefs.blur}px blur.`;
        const css = root.querySelector<HTMLTextAreaElement>('.ws-css-output');
        if (css) {
            css.value = appearanceCSS(prefs, reduced);
        }
    }
    function apply() { root.dataset.theme = prefs.theme; root.dataset.aura = String(prefs.aura); root.dataset.opaque = String(prefs.opaque); root.dataset.compact = String(prefs.compact); select.value = prefs.theme; applyMaterial(); save(); }
    if (reducedTransparency)
        s.on(reducedTransparency, 'change', applyMaterial);
    function icon(target: HTMLElement, item: Entry) { target.innerHTML = icons[item.kind === 'folder' ? 'folder' : item.icon ?? 'file'] ?? icons.file!; target.querySelector('svg')?.setAttribute('aria-hidden', 'true'); }
    function go(next: Entry[]) { path = next; selected = current(); query = ''; search.value = ''; setSection('files'); }
    function setSection(next: Section) { section = next; main.dataset.section = section; const isFiles = section === 'files'; root.querySelectorAll<HTMLElement>('.toolbar,.header,.canvas').forEach(x => x.hidden = !isFiles); page.hidden = isFiles; root.querySelectorAll<HTMLButtonElement>('.rail-btn').forEach(b => { const active = b.dataset.rail === section || (section === 'files' && b.dataset.rail === 'data' && path[1] === datasets); b.classList.toggle('active', active && !(b.dataset.rail === 'files' && path[1] === datasets)); b.setAttribute('aria-pressed', String(b.classList.contains('active'))); }); if (isFiles) {
        pageHandle?.destroy();
        pageHandle = undefined;
        render();
    }
    else {
        drawNav();
        drawPage();
        drawInspector();
        drawQuickTasks();
    } updateInspectorVisibility(); }
    function updateInspectorVisibility() { main.dataset.inspector = inspectorChoice === 'auto' ? 'auto' : inspectorChoice; $('detailToggle').setAttribute('aria-expanded', String(inspectorChoice === 'shown' || (inspectorChoice === 'auto' && (d.defaultView?.innerWidth ?? 0) > 1000))); }
    function drawNav() { nav.replaceChildren(); for (const folder of [tree, ...tree.children!.filter(x => x.kind === 'folder')]) {
        const b = btn('', 'place');
        b.className = 'nav-item' + (section === 'files' && folder === (path[1] ?? tree) ? ' active' : '');
        b.setAttribute('aria-current', section === 'files' && folder === (path[1] ?? tree) ? 'location' : 'false');
        const glyph = el('span', 'icon');
        icon(glyph, folder);
        b.append(glyph, el('span', 'name', folder.name));
        safelyBind(b, () => go(folder === tree ? [tree] : [tree, folder]));
        nav.append(b);
    } }
    // Dynamic children use element-local handlers: removed DOM nodes and closures can be collected.
    const callbacks = new WeakMap<HTMLElement, () => void>();
    function safelyBind(b: HTMLElement, fn: () => void) { callbacks.set(b, fn); b.dataset.bound = 'true'; }
    function drawTrail() { trail.replaceChildren(); path.forEach((entry, i) => { const b = btn(entry.name, 'crumb'); b.className = 'crumb'; b.style.cssText = 'background:transparent;border:0;padding:2px 0'; safelyBind(b, () => go(path.slice(0, i + 1))); if (i)
        trail.append(el('span', 'sep', '/')); trail.append(b); }); $<HTMLButtonElement>('backBtn').disabled = path.length === 1; }
    function drawFiles() { const all = children(), filtered = all.filter(x => [x.name, x.type, x.body, x.source].some(value => value?.toLowerCase().includes(query.toLowerCase().trim()))); files.className = 'items' + (prefs.view === 'list' ? ' list' : ''); files.replaceChildren(); $('currentTitle').textContent = current().name; $('currentMeta').textContent = `${all.length} item${all.length === 1 ? '' : 's'}`; $('statusCount').textContent = `${filtered.length} of ${all.length} items`; root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(b => { const on = b.dataset.view === prefs.view; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); }); if (!filtered.length)
        files.append(el('p', 'empty', query ? 'No matching files.' : 'This folder is empty.')); for (const item of filtered) {
        const b = btn('', 'entry');
        b.className = `item ${item.kind}${selected === item ? ' active' : ''}`;
        b.setAttribute('aria-label', item.kind === 'folder' ? `Open ${item.name}` : `Inspect ${item.name}`);
        const glyph = el('div', 'icon-wrap');
        icon(glyph, item);
        b.append(glyph, el('div', 'name', item.name), el('div', 'meta', item.kind === 'folder' ? 'Folder' : item.type ?? 'File'));
        if (prefs.view === 'list')
            b.append(el('div', 'kind', item.kind === 'folder' ? 'Folder' : item.source ?? item.size ?? 'File'));
        safelyBind(b, () => { if (item.kind === 'folder') {
            go([...path, item]);
            return;
        } selected = item; for (const tile of files.querySelectorAll('.item'))
            tile.classList.toggle('active', tile === b); drawInspector(); if (getComputedStyle($('inspector')).display === 'none') {
            inspectorChoice = 'shown';
            updateInspectorVisibility();
        } });
        files.append(b);
    } }
    function location(item: Entry) { return '/' + (item === current() ? path : [...path, item]).map(x => x.name).join('/'); }
    function drawInspector() { if (section !== 'files') {
        const labels = { overview: 'Workspace summary', activity: 'Session activity', tasks: 'Task progress', settings: 'Appearance' };
        $('detailName').textContent = labels[section];
        icon($('previewCard'), tree);
        const meta = $('detailMeta');
        meta.replaceChildren();
        for (const [k, v] of [['Mode', 'Offline catalogue'], ['Recorded events', String(activity.length)], ['Open tasks', String(tasks.filter(t => !t.done).length)]]) {
            const r = el('div', 'meta-row');
            r.append(el('small', '', k), el('span', '', v));
            meta.append(r);
        }
        $('detailActions').replaceChildren();
        return;
    } const item = selected; $('detailName').textContent = item.name; icon($('previewCard'), item); const meta = $('detailMeta'); meta.replaceChildren(); const rows = [['Type', item.kind === 'folder' ? 'Folder' : item.type ?? 'File'], [item.kind === 'folder' ? 'Contents' : 'Source', item.kind === 'folder' ? `${item.children?.length ?? 0} items` : item.source ?? 'Local'], ['Location', location(item)]]; if (item.updated)
        rows.push(['Published', item.updated]); for (const [k, v] of rows) {
        const r = el('div', 'meta-row');
        r.append(el('small', '', k), el('span', '', v));
        meta.append(r);
    } if (item.body) meta.append(el('p', 'ws-resource-summary', item.body)); const actions = $('detailActions'); actions.replaceChildren(); const source = publicSource(d, item, `Open ${item.source ?? 'source'} ↗`); if (source) actions.append(source); if (item.kind === 'file')
        actions.append(btn('Preview', 'open-file')); if (item !== tree)
        actions.append(btn('Rename', 'rename'), btn('Delete', 'delete')); }
    function render() { drawNav(); drawTrail(); drawFiles(); drawInspector(); drawQuickTasks(); }
    function modal(title: string, body: HTMLElement, action: string, handler: (form: HTMLFormElement) => string | void) { $('dialogTitle').textContent = title; $('dialogBody').replaceChildren(body); $('dialogError').textContent = ''; $('dialogSubmit').textContent = action; submit = handler; if (!dialog.open)
        dialog.showModal(); }
    function nameField(value = '') { const label = el('label', '', 'Name'), input = el('input'); input.name = 'name'; input.required = true; input.maxLength = 80; input.value = value; label.append(input); return label; }
    function validName(form: HTMLFormElement, siblings: Entry[], except?: Entry) { const value = String(new FormData(form).get('name') ?? '').trim(); if (!value || value.length > 80 || /[\\/\x00-\x1f]/.test(value) || value === '.' || value === '..')
        return null; if (siblings.some(x => x !== except && x.name.toLowerCase() === value.toLowerCase()))
        return null; return value; }
    function createFolder() { modal('New folder', nameField(), 'Create folder', form => { const value = validName(form, children()); if (!value)
        return 'Enter a unique name without slashes (up to 80 characters).'; children().push({ name: value, kind: 'folder', children: [] }); query = ''; search.value = ''; render(); log(`Created ${value}`); }); }
    function parentOf(item: Entry): Entry | undefined { return item === current() ? path.at(-2) : current(); }
    function rename() { const item = selected, parent = parentOf(item); if (!parent)
        return; modal('Rename item', nameField(item.name), 'Rename', form => { const value = validName(form, parent.children ?? [], item); if (!value)
        return 'Enter a unique valid name.'; item.name = value; render(); log(`Renamed to ${value}`); }); }
    function remove() { const item = selected, parent = parentOf(item); if (!parent)
        return; modal('Delete item', el('p', '', `Delete ${item.name}${item.kind === 'folder' ? ' and its contents' : ''} from this local catalogue?`), 'Delete', () => { parent.children = parent.children?.filter(x => x !== item) ?? []; if (item === current())
        path.pop(); selected = current(); render(); log(`Deleted ${item.name}`); }); }
    function openFile() { if (selected.kind !== 'file')
        return; const item = selected; const body = el('div'); body.append(el('p', 'small', `${item.type ?? 'File'} · ${item.source ?? 'Local resource'}`), el('pre', '', item.body ?? (item.type === 'TypeScript' ? 'export const workspace = { local: true };' : item.type === 'CSV' ? 'model,score\nalpha,0.82\nbeta,0.78' : item.type === 'JSON' ? '{\n  "theme": "tegridy",\n  "local": true\n}' : `# ${item.name}\n\nThis is sample workspace content, not a real disk file.`))); const source = publicSource(d, item); if (source) body.append(source); modal(item.name, body, 'Close', () => { }); }
    function taskRow(task: Task, full = false) { const row = el('label', full ? 'task-row' : ''); const input = el('input'); input.type = 'checkbox'; input.checked = task.done; input.dataset.task = String(task.id); input.setAttribute('aria-label', task.title); row.append(input, el('span', '', task.title)); if (full) {
        const outer = el('div', 'task-edit');
        const del = btn('Remove', 'remove-task');
        del.dataset.taskId = String(task.id);
        outer.append(row, del);
        return outer;
    } return row; }
    function drawQuickTasks() { const list = $('quickTasks'); list.replaceChildren(...tasks.slice(0, 5).map(t => taskRow(t))); const n = tasks.filter(t => t.done).length; $('taskCount').textContent = `${n}/${tasks.length}`; const progress = $<HTMLProgressElement>('taskProgress'); progress.max = Math.max(1, tasks.length); progress.value = n; }
    function drawPage() {
        if (section === 'files')
            return;
        pageHandle?.destroy();
        page.replaceChildren();
        $('statusCount').textContent = section[0]!.toUpperCase() + section.slice(1);
        const props: PageProps = { view: section, tree, tasks, activity, prefs, themes, completed,
            navigate: setSection, openFolder: entry => go([tree, entry]),
            setPreference: (key, value) => { prefs[key] = value; if (key === 'aura' && value === true && prefs.auraStrength === 0) {
                prefs.auraStrength = 65;
                apply();
                drawPage();
                page.querySelector<HTMLInputElement>('input[role=switch]')?.focus();
            }
            else if (key === 'theme' && value === 'tegridy') {
                Object.assign(prefs, materialDefaults);
                apply();
                drawPage();
                page.querySelector('select')?.focus();
            }
            else
                apply(); },
            exportCSS: () => appearanceCSS(prefs, !!reducedTransparency?.matches),
            setStep: value => { completed = value; log(value === 0 ? 'Workflow reset' : `Completed demo checklist step ${value}`); drawInspector(); drawPage(); const step = page.querySelector<HTMLElement>('[data-tg-component=stepper]'); const controls = step?.querySelectorAll<HTMLButtonElement>('button'); (value === 0 ? controls?.[0] : controls?.[0]?.disabled ? controls?.[1] : controls?.[0])?.focus(); },
            addTask: title => { const value = title.trim(); if (!value || value.length > 100) {
                message('Enter a task of 1–100 characters.');
                return false;
            } tasks.push({ id: ++serial, title: value, done: false }); log('Task added'); drawQuickTasks(); drawPage(); drawInspector(); page.querySelector<HTMLInputElement>('[data-tg-component=input] input')?.focus(); return true; },
            toggleTask: (id, done) => { const t = tasks.find(x => x.id === id); if (!t)
                return; t.done = done; log(done ? `Completed ${t.title}` : `Reopened ${t.title}`); drawQuickTasks(); drawInspector(); },
            removeTask: id => { tasks = tasks.filter(t => t.id !== id); log('Task removed'); drawQuickTasks(); drawPage(); drawInspector(); },
            clearActivity: () => { activity = []; drawPage(); drawInspector(); message('Activity cleared'); },
            reset: () => { Object.assign(prefs, materialDefaults, { theme: defaults.theme }); apply(); drawPage(); message('Appearance reset'); }
        };
        pageHandle = WorkspacePage(page, props);
        applyMaterial();
    }
    s.on(root, 'click', e => { const b = (e.target as Element).closest<HTMLButtonElement>('button'); if (!b || !root.contains(b) || b.disabled || page.contains(b))
        return; const fn = callbacks.get(b); if (fn) {
        fn();
        return;
    } const rail = b.dataset.rail; if (rail) {
        if (rail === 'data') {
            const folder = tree.children!.find(x => x === datasets);
            if (folder)
                go([tree, folder]);
            else
                go([tree]);
        }
        else
            setSection(rail as Section);
        return;
    } if (b.dataset.view) {
        prefs.view = b.dataset.view === 'list' ? 'list' : 'grid';
        save();
        drawFiles();
        return;
    } switch (b.id) {
        case 'backBtn':
            if (path.length > 1)
                go(path.slice(0, -1));
            return;
        case 'newFolderBtn':
            createFolder();
            return;
        case 'detailToggle': {
            const shown = getComputedStyle($('inspector')).display !== 'none';
            inspectorChoice = shown ? 'hidden' : 'shown';
            updateInspectorVisibility();
            return;
        }
        case 'dialogCancel':
            dialog.close();
            return;
    } switch (b.dataset.action) {
        case 'open-file':
            openFile();
            break;
        case 'rename':
            rename();
            break;
        case 'delete':
            remove();
            break;
    } });
    s.on(root, 'change', e => { const input = e.target as HTMLInputElement; if (page.contains(input))
        return; if (e.target === select) {
        prefs.theme = select.value;
        if (prefs.theme === 'tegridy')
            Object.assign(prefs, materialDefaults);
        apply();
        if (section === 'settings')
            drawPage();
    }
    else if (input.dataset.task) {
        const t = tasks.find(x => x.id === Number(input.dataset.task));
        if (t) {
            t.done = input.checked;
            root.querySelectorAll<HTMLInputElement>(`input[data-task="${t.id}"]`).forEach(c => c.checked = t.done);
            const n = tasks.filter(x => x.done).length;
            $('taskCount').textContent = `${n}/${tasks.length}`;
            $<HTMLProgressElement>('taskProgress').value = n;
            log(t.done ? `Completed ${t.title}` : `Reopened ${t.title}`);
            if (section !== 'files') {
                drawPage();
                drawInspector();
            }
        }
    }
    else if (input.dataset.setting) {
        const k = input.dataset.setting;
        if (k === 'theme' && themes.includes(input.value))
            prefs.theme = input.value;
        else if (k === 'aura' || k === 'opaque' || k === 'compact')
            prefs[k] = input.checked;
        apply();
    } });
    s.on(search, 'input', () => { query = search.value; drawFiles(); });
    s.on(note, 'input', () => { prefs.note = note.value.slice(0, 500); save(); });
    note.maxLength = 500;
    note.value = prefs.note;
    s.on(root, 'submit', e => { if (page.contains(e.target as Node))
        return; e.preventDefault(); const form = e.target as HTMLFormElement; if (form.id === 'dialogForm') {
        const error = submit?.(form);
        if (error) {
            $('dialogError').textContent = error;
            return;
        }
        dialog.close();
    }
    else if (form.dataset.form === 'task') {
        const title = String(new FormData(form).get('task') ?? '').trim();
        if (!title || title.length > 100)
            return;
        tasks.push({ id: ++serial, title, done: false });
        drawQuickTasks();
        drawPage();
        log('Task added');
    } });
    dialog.setAttribute('aria-labelledby', 'dialogTitle');
    s.on(dialog, 'close', () => { submit = undefined; });
    if (d.defaultView)
        s.on(d.defaultView, 'resize', updateInspectorVisibility);
    s.on(root, 'keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSection('files');
        search.focus();
    } if (e.key === 'Escape' && !dialog.open && inspectorChoice === 'shown') {
        inspectorChoice = 'auto';
        updateInspectorVisibility();
    } });
    themes.forEach(v => { const o = el('option', '', v[0]!.toUpperCase() + v.slice(1)); o.value = v; select.append(o); });
    root.querySelectorAll<HTMLButtonElement>('.rail-btn').forEach(b => b.title = b.getAttribute('aria-label') ?? '');
    apply();
    setSection('files');
});
const host = document.querySelector<HTMLElement>('#app');
if (host)
    Workspace(host, {});
