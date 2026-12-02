import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brand, favicon } from '../src/design/brand.ts';
import { themeCSS } from '../src/design/themes.ts';
import { themeCSS as libraryThemeCSS } from '../src/library/theme.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
export const csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'";
export function renderWorkspace(css: string, js: string): string {
    return `<!doctype html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="${csp}"><title>${brand.name} · Workspace</title>${favicon}<meta name="description" content="Native TypeScript UI components, themes and CSS export."><style id="workspace-styles">${css}</style></head><body><div id="app"></div><script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
}
async function bundle(entry: string): Promise<string> {
    const result = await Bun.build({ entrypoints: [join(root, entry)], target: 'browser', format: 'iife', minify: true });
    if (!result.success || result.outputs.length !== 1) throw new Error(result.logs.map(String).join('\n') || 'Unexpected bundle output');
    return result.outputs[0]!.text();
}
export async function build(): Promise<string> {
    const [library, workspace, js] = await Promise.all([
        Bun.file(join(root, 'src/styles/library.css')).text(),
        Bun.file(join(root, 'src/styles/workspace.css')).text(),
        bundle('src/workspace/index.ts'),
    ]);
    const libCSS = libraryThemeCSS() + '\n' + library;
    // Both namespaces share palette values. Keep the library stylesheet scoped.
    const workspaceStyles = themeCSS() + '\n' + libCSS + '\n' + workspace;
    const html = renderWorkspace(workspaceStyles, js);
    await mkdir(join(root, 'dist'), { recursive: true });
    await mkdir(join(root, 'lib'), { recursive: true });
    await Promise.all([Bun.write(join(root, 'dist/index.html'), html), Bun.write(join(root, 'lib/styles.css'), libCSS)]);
    return html;
}
if (import.meta.main) {
    const html = await build();
    console.log('Built dist/index.html');
    if (Bun.argv.includes('--tests')) {
        await mkdir(join(root, '.cache'), { recursive: true });
        const js = await bundle('tests/browser-runner.ts');
        const integration = await bundle('tests/workspace-runner.ts');
        await Bun.write(join(root, '.cache/components.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><title>Component tests</title><h1>Component tests</h1><pre id="report"></pre><div id="fixtures"></div><script>${js.replace(/<\/script/gi, '<\\/script')}</script></html>`);
        await Bun.write(join(root, '.cache/workspace.html'), html.replace('</body>', () => `<script>${integration.replace(/<\/script/gi, '<\\/script')}</script></body>`));
        console.log('Open .cache/components.html and .cache/workspace.html in a browser.');
    }
}
