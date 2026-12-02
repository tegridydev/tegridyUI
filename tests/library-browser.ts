import { defineComponent, node, Button, TokenInput, Tabs, DataTable, Stepper, Inspector, ActivityMatrix, DensityList, MaterialComparator, StateView, Disclosure, Grid, Stack, Row, Panel, Surface, Switch, TextInput, Select, Range } from '../src/library/index.ts';
/** Browser contract tests. Run via generated browser-tests.html (no network). */
export function runLibraryTests(host: HTMLElement): string[] {
    const results: string[] = [];
    const check = (name: string, run: () => void) => {
        const fixture = node(host.ownerDocument, 'div');
        host.append(fixture);
        try {
            runWith(fixture, run);
            results.push(`PASS ${name}`);
        }
        catch (e) {
            results.push(`FAIL ${name}: ${String(e)}`);
        }
        finally {
            fixture.remove();
        }
    };
    let f: HTMLElement;
    function runWith(fixture: HTMLElement, run: () => void) {
        f = fixture;
        run();
    }
    const assert = (ok: unknown, message = 'Assertion failed') => {
        if (!ok)
            throw new Error(message);
    };
    const q = <T extends HTMLElement>(root: ParentNode, sel: string) => {
        const el = root.querySelector<T>(sel);
        if (!el)
            throw new Error('Missing ' + sel);
        return el;
    };
    const event = (target: HTMLElement, type: string) => target.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }));
    check('mount, stable root, failed update rollback, destroy, listener cleanup', () => {
        let events = 0, cleaned = 0;
        const C = defineComponent<{
            fail?: boolean;
        }>('test', (s, p) => {
            s.cleanup(() => cleaned++);
            const b = node(s.document, 'button', '', 'Click');
            s.root.append(b);
            s.on(b, 'click', () => events++);
            if (p.fail)
                throw new Error('Expected');
        });
        const c = C(f, {});
        const root = c.element, old = q<HTMLButtonElement>(root, 'button');
        old.click();
        assert(events === 1);
        try {
            c.update({ fail: true });
            throw new Error('Must fail');
        }
        catch (e) {
            assert((e as Error).message === 'Expected');
        }
        assert(cleaned === 1 && q(root, 'button') === old);
        c.update({});
        assert(c.element === root && cleaned === 2);
        old.click();
        assert(events === 1);
        const latest = q<HTMLButtonElement>(root, 'button');
        c.destroy();
        c.destroy();
        latest.click();
        assert(cleaned === 3 && events === 1 && c.destroyed && !root.isConnected);
        let threw = false;
        try {
            c.update({});
        }
        catch {
            threw = true;
        }
        assert(threw);
    });
    check('nested children dispose on parent update and destroy', () => {
        let disposed = 0, clicks = 0;
        const C = defineComponent('child', (s) => {
            s.cleanup(() => disposed++);
            const b = node(s.document, 'button', '', 'Child');
            s.root.append(b);
            s.on(b, 'click', () => clicks++);
        });
        const props = { children: [(s: import('../src/library/core.ts').RenderScope, h: HTMLElement) => {
                    s.mount(h, C, {});
                }] };
        const p = Stack(f, props);
        const old = q<HTMLButtonElement>(p.element, 'button');
        p.update(props);
        assert(disposed === 1);
        old.click();
        assert(clicks === 0);
        p.destroy();
        assert(disposed === 2);
    });
    check('two independent token editors and literal markup', () => {
        let a: readonly string[] = [];
        const x = TokenInput(f, { values: ['one'], onChange: v => a = v });
        const y = TokenInput(f, { values: ['two'] });
        const input = q<HTMLInputElement>(x.element, 'input');
        input.value = '<svg>';
        event(q(x.element, 'form'), 'submit');
        assert(a[1] === '<svg>' && !x.element.querySelector('svg'));
        assert(y.element.textContent?.includes('two') && !y.element.textContent?.includes('<svg>'));
        q<HTMLButtonElement>(x.element, '[aria-label="Remove <svg>"]').click();
        assert(a.length === 1);
        x.destroy();
        y.destroy();
    });
    check('unique ARIA IDs and keyboard tabs', () => {
        const config = { label: 'Tabs', items: [{ key: 'a', label: 'First', body: 'First panel' }, { key: 'b', label: 'Second', body: 'Second panel' }] };
        const a = Tabs(f, config), b = Tabs(f, config);
        const ids = Array.from(f.querySelectorAll('[id]')).map(x => x.id);
        assert(new Set(ids).size === ids.length);
        q(a.element, '[role=tab]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        assert(a.element.querySelectorAll('[role=tab]')[1]?.getAttribute('aria-selected') === 'true');
        assert(b.element.querySelector('[role=tab]')?.getAttribute('aria-selected') === 'true');
        a.destroy();
        b.destroy();
    });
    check('generic table sorting, filtering, empty rows', () => {
        const t = DataTable(f, { label: 'Data', rows: [{ name: 'A', n: 2 }, { name: 'B', n: 1 }], columns: [{ key: 'name', label: 'Name', value: r => r.name }, { key: 'n', label: 'Count', value: r => r.n, sortable: true }], filter: { label: 'Name', value: r => r.name } });
        q<HTMLButtonElement>(t.element, 'th button').click();
        assert(q(t.element, 'tbody tr').textContent === 'B1');
        const input = q<HTMLInputElement>(t.element, 'input');
        input.value = 'absent';
        event(input, 'input');
        assert(q(t.element, 'tbody').textContent === 'No matching records');
        t.destroy();
    });
    check('stepper boundaries and reset', () => {
        const h = Stepper(f, { steps: ['One', 'Two'] });
        const [next, reset] = Array.from(h.element.querySelectorAll('button'));
        next!.click();
        next!.click();
        assert(next!.disabled && q<HTMLProgressElement>(h.element, 'progress').value === 2);
        reset!.click();
        assert(q<HTMLProgressElement>(h.element, 'progress').value === 0);
        h.update({ steps: [] });
        assert(q<HTMLButtonElement>(h.element, 'button').disabled);
        h.destroy();
    });
    check('inspector resize and selection', () => {
        let value = '', width = 0;
        const h = Inspector(f, { items: [{ key: 'a', title: 'A', detail: 'Alpha' }, { key: 'b', title: 'B', detail: 'Beta' }], onSelect: x => value = x, onResize: x => width = x });
        h.element.querySelectorAll('button')[1]!.click();
        assert(value === 'b');
        const range = q<HTMLInputElement>(h.element, 'input');
        range.value = '55';
        event(range, 'input');
        assert(width === 55);
        h.destroy();
    });
    check('activity selection and configurable columns', () => {
        let selected = -1;
        const h = ActivityMatrix(f, { label: 'Days', columns: 2, days: [{ label: 'A', count: 0 }, { label: 'B', count: 10 }], onSelect: i => selected = i });
        h.element.querySelectorAll('button')[1]!.click();
        assert(selected === 1);
        h.destroy();
    });
    check('density and material callbacks', () => {
        let density = '', coverage = 0;
        const a = DensityList(f, { rows: [{ label: 'Name', detail: 'Ready' }], onChange: x => density = x });
        q<HTMLButtonElement>(a.element, 'button').click();
        assert(density === 'compact');
        const b = MaterialComparator(f, { title: 'Sample', description: 'Example', onChange: x => coverage = x });
        const range = q<HTMLInputElement>(b.element, 'input');
        range.value = '81';
        event(range, 'input');
        assert(coverage === 81);
        a.destroy();
        b.destroy();
    });
    check('state update and native disclosure', () => {
        const a = StateView(f, { state: 'loading', title: 'Load', description: 'Example' });
        assert(a.element.querySelectorAll('.tg-skeleton').length === 3);
        a.update({ state: 'error', title: 'Failed', description: 'Example' });
        assert(!a.element.querySelector('.tg-skeleton') && a.element.textContent?.includes('Failed'));
        const b = Disclosure(f, { items: [{ title: 'Detail', body: 'Content', open: true }] });
        assert(q<HTMLDetailsElement>(b.element, 'details').open);
        a.destroy();
        b.destroy();
    });
    check('primitive controls and composable layouts', () => {
        let clicks = 0, text = '', on = false, value = '', range = 0;
        const h = Surface(f, { theme: 'slate', children: [(s, h) => {
                    s.mount(h, Grid, { children: [(s, h) => {
                                s.mount(h, Panel, { title: 'Controls', children: [(s, h) => {
                                            s.mount(h, Row, { children: [(s, h) => {
                                                        s.mount(h, Button, { label: 'Save', onClick: () => clicks++ });
                                                    }, (s, h) => {
                                                        s.mount(h, Switch, { label: 'On', onChange: x => on = x });
                                                    }] });
                                        }, (s, h) => {
                                            s.mount(h, TextInput, { label: 'Text', onChange: x => text = x });
                                        }, (s, h) => {
                                            s.mount(h, Select, { label: 'Option', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }], onChange: x => value = x });
                                        }, (s, h) => {
                                            s.mount(h, Range, { label: 'Range', value: 10, onChange: x => range = x });
                                        }] });
                            }] });
                }] });
        q<HTMLButtonElement>(h.element, 'button').click();
        q<HTMLInputElement>(h.element, 'input[type=checkbox]').click();
        const input = q<HTMLInputElement>(h.element, 'input[type=text]');
        input.value = 'Test';
        event(input, 'input');
        const select = q<HTMLSelectElement>(h.element, 'select');
        select.value = 'b';
        event(select, 'change');
        const slider = q<HTMLInputElement>(h.element, 'input[type=range]');
        slider.value = '25';
        event(slider, 'input');
        assert(clicks === 1 && on && text === 'Test' && value === 'b' && range === 25);
        h.destroy();
        assert(!f.children.length);
    });
    return results;
}
