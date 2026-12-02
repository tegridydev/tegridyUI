/** Small DOM-first component runtime. No global listeners or implicit reconciliation. */
export interface ComponentHandle<P> {
    readonly element: HTMLElement;
    readonly destroyed: boolean;
    /** Replace configuration and local state. User events do not call update implicitly. */
    update(props: P): void;
    destroy(): void;
}
export type Component<P> = (host: HTMLElement, props: P) => ComponentHandle<P>;
export interface RenderScope {
    readonly root: HTMLElement;
    readonly document: Document;
    readonly signal: AbortSignal;
    id(prefix?: string): string;
    on<T extends EventTarget, K extends keyof HTMLElementEventMap>(target: T, type: K, listener: (event: HTMLElementEventMap[K]) => void): void;
    cleanup(callback: () => void): void;
    mount<P>(host: HTMLElement, component: Component<P>, props: P): ComponentHandle<P>;
}
export type Content = string | ((scope: RenderScope, host: HTMLElement) => void);
let serial = 0;
export function node<K extends keyof HTMLElementTagNameMap>(doc: Document, tag: K, className = '', text?: string): HTMLElementTagNameMap[K] {
    const el = doc.createElement(tag);
    el.className = className;
    if (text !== undefined)
        el.textContent = text;
    return el;
}
export function content(scope: RenderScope, host: HTMLElement, value: Content): void {
    if (typeof value === 'string')
        host.append(scope.document.createTextNode(value));
    else
        value(scope, host);
}
export function defineComponent<P>(name: string, render: (scope: RenderScope, props: P) => void): Component<P> {
    return (host, initial) => {
        const doc = host.ownerDocument;
        const root = node(doc, 'div', 'tg-ui');
        root.dataset.tgComponent = name;
        let dead = false;
        let dispose = () => { };
        function update(props: P) {
            if (dead)
                throw new Error(`Cannot update destroyed ${name}`);
            // Render transactionally: failed configuration leaves the previous view intact.
            const stage = node(doc, 'div', 'tg-content');
            const controller = new (doc.defaultView?.AbortController ?? AbortController)();
            const cleanups: Array<() => void> = [];
            const scope: RenderScope = {
                root: stage, document: doc, signal: controller.signal,
                id(prefix = 'control') {
                    let id: string;
                    do {
                        id = `tg-${prefix}-${++serial}`;
                    } while (doc.getElementById(id));
                    return id;
                },
                on(target, type, listener) {
                    target.addEventListener(type, listener as EventListener, { signal: controller.signal });
                },
                cleanup(callback) {
                    if (controller.signal.aborted)
                        callback();
                    else
                        cleanups.push(callback);
                },
                mount(target, component, config) {
                    if (!stage.contains(target) && target !== stage)
                        throw new Error('Child mount must be inside its owner');
                    const child = component(target, config);
                    scope.cleanup(() => child.destroy());
                    return child;
                },
            };
            const stop = () => {
                controller.abort();
                // A throwing cleanup must not prevent sibling teardown.
                const errors: unknown[] = [];
                for (const fn of cleanups.splice(0).reverse()) {
                    try {
                        fn();
                    }
                    catch (error) {
                        errors.push(error);
                    }
                }
                if (errors.length)
                    console.error(new AggregateError(errors, `Cleanup failed: ${name}`));
            };
            try {
                render(scope, props);
            }
            catch (error) {
                stop();
                throw error;
            }
            dispose();
            root.replaceChildren(stage);
            dispose = stop;
        }
        const handle: ComponentHandle<P> = { element: root, get destroyed() {
                return dead;
            }, update, destroy() {
                if (dead)
                    return;
                dead = true;
                dispose();
                root.remove();
            } };
        update(initial);
        host.append(root);
        return handle;
    };
}
export function button(scope: RenderScope, label: string, action: () => void, variant = ''): HTMLButtonElement {
    const b = node(scope.document, 'button', `tg-button ${variant}`, label);
    b.type = 'button';
    scope.on(b, 'click', action);
    return b;
}
export function label(scope: RenderScope, text: string, control: HTMLElement): HTMLLabelElement {
    const l = node(scope.document, 'label', 'tg-field', text);
    l.append(control);
    return l;
}
export function clamp(value: number, min: number, max: number, fallback = min): number {
    return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}
export function requireUnique(items: readonly string[]): void {
    if (new Set(items).size !== items.length || items.some(x => !x.trim()))
        throw new Error('Keys must be unique and non-empty');
}
