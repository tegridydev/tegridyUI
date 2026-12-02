import { verifyWorkspaceContent } from './workspace-content-browser.ts';
import { verifyWorkspaceGlass } from './workspace-glass-browser.ts';
const report = document.createElement('pre');
report.id = 'report';
report.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:100;background:#141925;color:white;padding:12px;max-width:90vw;white-space:pre-wrap';
try {
    verifyWorkspaceContent(document);
    verifyWorkspaceGlass(document);
    report.textContent = 'PASS catalogue links, summaries and workspace material controls';
    document.body.dataset.passed = 'true';
} catch (error) {
    report.textContent = `FAIL ${String(error)}`;
    document.body.dataset.passed = 'false';
}
document.body.append(report);
