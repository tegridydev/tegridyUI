import { runLibraryTests } from './library-browser.ts';
const report = document.querySelector<HTMLElement>('#report')!;
const results = runLibraryTests(document.querySelector<HTMLElement>('#fixtures')!);
report.textContent=results.join('\n');document.body.dataset.passed=String(results.every(x=>x.startsWith('PASS')));
