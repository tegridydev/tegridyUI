/** Browser integration probe. Run against dist/index.html in a fresh page.
 * Does not require network access or a test framework. Restores appearance controls.
 */
export function verifyWorkspaceGlass(doc: Document): void {
    const root = doc.querySelector<HTMLElement>('.ws-shell');
    if (!root || !doc.defaultView) throw new Error('Open the workspace example first');
    const win = doc.defaultView;
    const settings = root.querySelector<HTMLButtonElement>('.rail-btn[data-rail=settings]');
    if (!settings) throw new Error('Settings route missing');
    settings.click();
    const slider = root.querySelector<HTMLInputElement>('.page [data-tg-component=range] input');
    const window = root.querySelector<HTMLElement>('.window');
    const panel = root.querySelector<HTMLElement>('.page .tg-panel');
    const opaque = [...root.querySelectorAll<HTMLInputElement>('.page input[role=switch]')]
        .find(el => el.closest('label')?.textContent?.includes('Opaque surfaces'));
    if (!slider || !window || !panel || !opaque) throw new Error('Material controls missing');
    if (win.matchMedia('(prefers-reduced-transparency: reduce)').matches) throw new Error('Disable system reduced transparency for the glass probe');
    const previous = slider.value, wasOpaque = opaque.checked;
    const set = (value: string) => { slider.value = value; slider.dispatchEvent(new Event('input', {bubbles:true})); };
    const colour = (el: HTMLElement) => win.getComputedStyle(el).backgroundColor;
    try {
        if (opaque.checked) opaque.click();
        const fills = ['0','20','100'].map(value => {set(value);return [colour(window),colour(panel)];});
        for (let i=0;i<2;i++) if(new Set(fills.map(fill=>fill[i])).size!==3) throw new Error('Surface colour did not respond to slider');
        if (!fills[0]![0]!.startsWith('rgb(') || !fills[2]![0]!.endsWith(', 0)')) throw new Error('Window tint endpoints are not literal');
        const css=root.querySelector<HTMLTextAreaElement>('.ws-css-output');
        if(!css?.value.includes('--ws-alpha: 0;'))throw new Error('CSS export not synchronised');
        opaque.click();
        if (!slider.disabled || win.getComputedStyle(window).backdropFilter !== 'none') throw new Error('Opaque override failed');
        opaque.click();
        if (slider.disabled) throw new Error('Slider did not recover from opaque mode');
    } finally {
        if (opaque.checked) opaque.click();
        set(previous);
        if(wasOpaque) opaque.click();
    }
}
