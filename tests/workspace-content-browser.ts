import { tree, publicSource } from '../src/workspace/data.ts';

/** Verify the bundled catalogue, not remote sites or mutable account statistics. */
export function verifyWorkspaceContent(doc: Document): void {
    const root = doc.querySelector<HTMLElement>('.ws-shell');
    if (!root) throw new Error('Workspace missing');
    const click = (selector: string) => {
        const el = root.querySelector<HTMLButtonElement>(selector);
        if (!el) throw new Error(`Missing ${selector}`);
        el.click();
    };
    click('.rail-btn[data-rail=files]');
    while (!root.querySelector<HTMLButtonElement>('#backBtn')!.disabled) click('#backBtn');
    let checked = 0;
    for (const folder of tree.children ?? []) {
        const place = [...root.querySelectorAll<HTMLButtonElement>('#items button')].find(el => el.getAttribute('aria-label') === `Open ${folder.name}`);
        if (!place) throw new Error(`Missing folder ${folder.name}`);
        place.click();
        for (const item of folder.children ?? []) {
            const tile = [...root.querySelectorAll<HTMLButtonElement>('#items button')].find(el => el.getAttribute('aria-label') === `Inspect ${item.name}`);
            if (!tile) throw new Error(`Missing resource ${item.name}`);
            tile.click();
            const link = root.querySelector<HTMLAnchorElement>('#detailActions a');
            if (link?.href !== new URL(item.url!).href || link.target !== '_blank' || !link.rel.includes('noopener')) throw new Error(`Invalid source ${item.name}`);
            if (!root.querySelector('#detailMeta')?.textContent?.includes(item.body!)) throw new Error(`Missing summary ${item.name}`);
            checked++;
        }
        click('#backBtn');
    }
    if (!checked) throw new Error('Empty catalogue');
    for (const url of ['javascript:alert(1)', 'https://example.org/', 'not a url', 'https://user@github.com/']) {
        if (publicSource(doc, { name: 'Invalid source', kind: 'file', url })) throw new Error('Unexpected unsafe link');
    }
}
