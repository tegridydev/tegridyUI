import { brand, githubLink } from '../design/brand.ts';
import { catalogueDate } from './data.ts';
export const markup = `
<div class="app-bg" aria-hidden="true"></div>
<div class="workspace">
  <aside class="rail" aria-label="Workspace shortcuts">
    <button type="button" class="brand" data-rail="overview" title="TegridyUI home" aria-label="TegridyUI home">
      <svg viewBox="0 0 24 24"><path d="M12 3 21 8 12 13 3 8Z"></path><path d="M5 12l7 4 7-4"></path><path d="M5 16l7 4 7-4"></path></svg>
    </button>
    <button class="rail-btn active" data-rail="files" aria-label="Files"><svg viewBox="0 0 24 24"><path d="M3 7V5h7l3 3h8v12H3Z"></path></svg></button>
    <button class="rail-btn" data-rail="overview" aria-label="Overview"><svg viewBox="0 0 24 24"><path d="M4 4h7v7H4z"></path><path d="M13 4h7v7h-7z"></path><path d="M4 13h7v7H4z"></path><path d="M13 13h7v7h-7z"></path></svg></button>
    <button class="rail-btn" data-rail="activity" aria-label="Activity"><svg viewBox="0 0 24 24"><path d="M4 14h4l2-5 4 9 2-4h4"></path></svg></button>
    <button class="rail-btn" data-rail="data" aria-label="Datasets"><svg viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="7" ry="3"></ellipse><path d="M5 5v14c0 1.7 3.1 3 7 3s7-1.3 7-3V5"></path><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"></path></svg></button>
    <button class="rail-btn" data-rail="tasks" aria-label="Tasks"><svg viewBox="0 0 24 24"><path d="M8 6h12"></path><path d="M8 12h12"></path><path d="M8 18h12"></path><path d="M4 6h.01"></path><path d="M4 12h.01"></path><path d="M4 18h.01"></path></svg></button>
    <div class="spacer"></div>
    <button class="rail-btn" data-rail="settings" aria-label="Settings"><svg viewBox="0 0 24 24"><path d="M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7Z"></path><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.04 1.56V21a2 2 0 0 1-4 0v-.09a1.7 1.7 0 0 0-1.04-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.04H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.64 8.4a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1.04-1.56V3a2 2 0 0 1 4 0v.09a1.7 1.7 0 0 0 1.04 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.64.26 1.06.88 1.06 1.57V10a2 2 0 1 1 0 4h-.09c-.68 0-1.3.42-1.56 1z"></path></svg></button>
  </aside>

  <section class="window" aria-label="tegridyUI workspace window">
    <div class="topbar">
      <div class="traffic" aria-hidden="true"><span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span></div>
      <div class="window-title">${brand.name} <span class="ws-title-separator">/</span> Workspace</div>
      <div class="window-meta">LOCAL</div>${githubLink}<button type="button" class="icon-button detail-toggle" id="detailToggle" aria-label="Toggle details" title="Toggle details"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></svg></button>
    </div>

    <div class="main">
      <aside class="sidebar">
        <div class="section-label">Places</div>
        <nav class="nav-list" id="navList"></nav>
        <div class="section-label" style="margin-top:18px">Resources</div>
        <div class="ws-profile-links"><a href="https://github.com/tegridydev" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="https://huggingface.co/tegridydev" target="_blank" rel="noopener noreferrer">Hugging Face ↗</a><a href="https://tegridydev.com/" target="_blank" rel="noopener noreferrer">Website ↗</a></div>
        <div class="small" style="margin-top:12px">Curated public catalogue<br>${catalogueDate}</div>
      </aside>

      <main class="content">
        <div class="toolbar">
          <button class="icon-button back" id="backBtn" aria-label="Go back">
            <svg viewBox="0 0 24 24"><path d="M15 18 9 12l6-6"></path></svg>
          </button>
          <div class="segmented view-switch" role="group" aria-label="View mode">
            <button type="button" class="active" data-view="grid" aria-label="Grid view">
              <svg viewBox="0 0 24 24"><path d="M4 4h6v6H4z"></path><path d="M14 4h6v6h-6z"></path><path d="M4 14h6v6H4z"></path><path d="M14 14h6v6h-6z"></path></svg>
            </button>
            <button type="button" data-view="list" aria-label="List view">
              <svg viewBox="0 0 24 24"><path d="M9 6h11"></path><path d="M9 12h11"></path><path d="M9 18h11"></path><path d="M4 6h.01"></path><path d="M4 12h.01"></path><path d="M4 18h.01"></path></svg>
            </button>
          </div>
          <div class="breadcrumbs crumbs" id="breadcrumbs"></div>
          <label class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg><input id="searchInput" type="search" placeholder="Search resources..." aria-label="Search files"></label>
          <div class="theme-wrap"><select class="theme-select" id="themeSelect" aria-label="Theme"></select></div>
          <div class="new-wrap"><button class="new-folder" id="newFolderBtn" type="button">＋ New folder</button></div>
        </div>

        <div class="header">
          <div class="title-wrap">
            <h1 id="currentTitle">Workspace</h1>
            <p id="currentMeta">6 items</p>
          </div>
          <div class="heading-actions"><span class="chip">Public resources</span></div>
        </div>

        <div class="canvas">
          <div id="items" class="items"></div>
        </div>
        <section class="page" id="page" hidden></section>
      </main>

      <aside class="inspector" id="inspector">
        <div class="preview-card" id="previewCard"></div>
        <div>
          <h2 id="detailName">Workspace</h2>
          <div class="meta-grid" id="detailMeta"></div><div class="detail-actions" id="detailActions"></div>
        </div>
        <div class="note">
          <label class="small" for="noteInput">Quick note</label>
          <input id="noteInput" type="text" placeholder="Capture a thought…">
          <div class="task-heading"><strong>Try it</strong><span class="small" id="taskCount"></span></div><div class="tasks" id="quickTasks"></div><progress id="taskProgress" aria-label="Task completion" max="3" value="0"></progress>
        </div>
      </aside>
    </div>

    <div class="statusbar">
      <span id="statusCount">6 of 6 items</span>
      <span><span class="ws-footer-brand">${brand.name} v${brand.version} · </span>Offline catalogue · Local edits only</span>
    </div>
  </section>
</div>
<dialog class="ws-dialog" id="dialog"><form id="dialogForm"><h2 id="dialogTitle"></h2><div id="dialogBody"></div><p class="form-error" id="dialogError" role="alert"></p><div class="dialog-actions"><button type="button" id="dialogCancel">Cancel</button><button type="submit" class="primary" id="dialogSubmit">Save</button></div></form></dialog><div id="toast" role="status" class="toast" hidden></div>
`;
