// Kept as a string inside the editor chunk so visitors never download it.
export const EDITOR_CSS = `
html[data-editing] [data-edit] { outline: 1px dashed rgb(var(--accent) / .75); outline-offset: 3px; border-radius: 3px; cursor: text; }
html[data-editing] [data-edit]:hover { outline: 2px solid rgb(var(--accent)); background-color: rgb(var(--accent) / .16); }
html[data-editing] [data-edit]:empty::before { content: "+ Add text"; opacity: .65; font-style: italic; }

.ed-bar, .ed-pop, .ed-dialog, .ed-toast { font-family: var(--font-inter), system-ui, sans-serif; color: rgb(var(--ink)); background: rgb(var(--panel)); border: 1px solid rgb(var(--line)); box-shadow: 0 16px 48px -12px rgb(0 0 0 / .45); }
.ed-bar { position: fixed; z-index: 60; bottom: 16px; left: 16px; display: flex; gap: 2px; padding: 5px; border-radius: 14px; font-size: 11px; line-height: 1.2; white-space: nowrap; }
.ed-bar a, .ed-bar button { display: flex; flex-direction: column; align-items: center; gap: 5px; min-width: 62px; padding: 9px 2px; border-radius: 9px; color: rgb(var(--muted)); }
.ed-bar a:hover, .ed-bar button:hover { color: rgb(var(--ink)); background: rgb(var(--panel-2)); }
.ed-bar button[aria-pressed=true], .ed-bar button[aria-pressed=true]:hover { color: #fff; background: #7c3aed; }
.ed-bar svg { width: 17px; height: 17px; }
/* a rail in the left margin where the page has one, otherwise bottom left */
@media (min-width: 1280px) {
  .ed-bar { flex-direction: column; left: 6px; top: 50%; bottom: auto; transform: translateY(-50%); }
}
@media (max-width: 1279px) {
  html[data-editing] body { padding-bottom: 84px; }
}
.ed-toast { position: fixed; z-index: 61; bottom: 88px; left: 50%; transform: translateX(-50%); padding: 10px 16px; border-radius: 10px; font-size: 14px; max-width: calc(100vw - 32px); }
.ed-toast a { color: rgb(var(--accent)); text-decoration: underline; margin-left: 8px; }

.ed-drafts { display: flex; flex-direction: column; gap: 8px; margin-top: 20px; padding: 16px; border: 1px dashed rgb(var(--accent)); border-radius: 12px; font-size: 15px; }
.ed-drafts strong { font-size: 13px; color: rgb(var(--muted)); font-weight: 500; }
.ed-drafts a { color: rgb(var(--accent)); text-decoration: underline; }
.ed-slot { display: inline-flex; gap: 6px; font-family: var(--font-inter), system-ui, sans-serif; letter-spacing: 0; text-transform: none; }
.ed-slot:not(.ed-compact) { margin-top: 12px; }
.ed-compact { margin-left: auto; gap: 2px; }
.ed-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 7px 12px; border-radius: 9px; border: 1px solid rgb(var(--line)); background: rgb(var(--panel)); color: rgb(var(--ink)); font-size: 12.5px; font-weight: 500; line-height: 1.2; white-space: nowrap; cursor: pointer; }
.ed-btn:hover { border-color: rgb(var(--accent)); }
.ed-btn:disabled { opacity: .55; cursor: default; }
.ed-compact .ed-btn { padding: 5px; border-color: transparent; background: transparent; color: rgb(var(--muted)); }
.ed-compact .ed-btn:hover { color: rgb(var(--accent)); }
.ed-primary { background: #7c3aed; border-color: #7c3aed; color: #fff; }
.ed-danger { background: #be123c; border-color: #be123c; color: #fff; }
.ed-bar :focus-visible, .ed-btn:focus-visible, .ed-row-tools button:focus-visible, .ed-dialog summary:focus-visible { outline: 2px solid rgb(var(--accent)); outline-offset: 2px; }

.ed-pop { position: fixed; z-index: 62; padding: 8px; border-radius: 12px; }
.ed-pop .ed-input { max-height: 55vh; }
.ed-pop footer { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.ed-pop footer span { margin-right: auto; font-size: 12px; color: rgb(var(--muted)); }
.ed-error { margin: 8px 0 0; font-size: 13px; line-height: 1.4; color: rgb(var(--down)); }

.ed-input { display: block; width: 100%; padding: 8px 10px; border: 1px solid rgb(var(--line)); border-radius: 8px; background: rgb(var(--bg)); color: rgb(var(--ink)); font-size: 15px; line-height: 1.5; }
.ed-input:focus { outline: 2px solid rgb(var(--accent)); outline-offset: 0; }
textarea.ed-input { resize: vertical; }
.ed-color { width: 56px; height: 34px; padding: 2px; border: 1px solid rgb(var(--line)); border-radius: 8px; background: rgb(var(--bg)); }
.ed-multi { display: grid; gap: 6px; font-size: 14px; }
.ed-multi label { display: flex; align-items: center; gap: 8px; cursor: pointer; }

.ed-dialog { padding: 0; border-radius: 16px; width: min(440px, calc(100vw - 24px)); max-height: calc(100dvh - 24px); margin: auto; }
.ed-dialog::backdrop { background: rgb(0 0 0 / .5); }
.ed-dialog h2 { font-size: 18px; font-weight: 600; }
.ed-small { padding: 24px; }
.ed-small p { margin: 8px 0 20px; font-size: 14px; line-height: 1.5; color: rgb(var(--muted)); }
.ed-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.ed-form { width: min(560px, 100vw); height: 100dvh; max-height: 100dvh; margin: 0 0 0 auto; border-radius: 16px 0 0 16px; }
.ed-form form { display: flex; flex-direction: column; height: 100%; }
.ed-form header, .ed-form form > footer { padding: 16px 24px; border-bottom: 1px solid rgb(var(--line)); }
.ed-form form > footer { border-bottom: 0; border-top: 1px solid rgb(var(--line)); }
.ed-form .ed-error { margin: 0 0 12px; }
.ed-body { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 20px 24px; }
.ed-body, .ed-stack { display: flex; flex-direction: column; gap: 16px; }
.ed-field label { display: block; margin-bottom: 5px; font-size: 13px; font-weight: 500; }
.ed-field small { display: block; margin-top: 4px; font-size: 12px; color: rgb(var(--muted)); }
.ed-field .ed-multi label { display: flex; margin: 0; font-weight: 400; }
.ed-check { display: flex; flex-direction: row-reverse; justify-content: flex-end; align-items: center; gap: 8px; }
.ed-check label { margin: 0; }
.ed-dialog details { border-top: 1px solid rgb(var(--line)); padding-top: 14px; }
.ed-dialog summary { font-size: 14px; font-weight: 600; cursor: pointer; }
.ed-dialog details > .ed-stack { margin-top: 14px; }
.ed-list { display: flex; flex-direction: column; align-items: stretch; gap: 10px; min-width: 0; }
.ed-list legend { margin-bottom: 8px; font-size: 13px; font-weight: 600; }
.ed-row { display: flex; flex-direction: column; gap: 10px; padding: 12px; border: 1px solid rgb(var(--line)); border-radius: 12px; background: rgb(var(--panel-2) / .5); }
.ed-row-tools { display: flex; align-items: center; gap: 2px; font-size: 12px; color: rgb(var(--muted)); }
.ed-row-tools span { margin-right: auto; text-transform: capitalize; }
.ed-row-tools button { padding: 6px; border-radius: 6px; }
.ed-row-tools button:hover:not(:disabled) { color: rgb(var(--accent)); }
.ed-row-tools button:disabled { opacity: .3; }
`;
