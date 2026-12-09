import { portfolio, projects } from './config.ts';
import { bindDialog, element, text } from './dom.ts';
import { renderContent } from './render.ts';
import { mountMotion } from './motion.ts';
import { mountCrowd } from './crowd.ts';
import { mountSpotlight } from './spotlight.ts';
import { answerQuestion, type ConversationContext } from './knowledge.ts';
import { createDraft } from './contact.ts';

renderContent();
const controller = new AbortController();
const { signal } = controller;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const hover = matchMedia('(hover: hover) and (pointer: fine)');
const nav = element('#navigation');
const navButton = element<HTMLButtonElement>('.menu-button');
const closeMenu = (restore = false) => {
  nav.hidden = true; navButton.setAttribute('aria-expanded', 'false'); navButton.setAttribute('aria-label', 'Open navigation');
  document.body.classList.remove('menu-open');
  if (restore) navButton.focus({ preventScroll: true });
};
navButton.addEventListener('click', () => {
  const open = nav.hidden;
  document.body.classList.toggle('menu-open', open);
  nav.hidden = !open; navButton.setAttribute('aria-expanded', String(open)); navButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (open) element<HTMLButtonElement>('.navigation-close').focus({ preventScroll: true });
}, { signal });
element('.navigation-close').addEventListener('click', () => closeMenu(true), { signal });
nav.addEventListener('click', event => {
  const link = (event.target as Element).closest<HTMLAnchorElement>('a');
  if (link) closeMenu(!link.hash);
}, { signal });
document.addEventListener('click', event => { if (!nav.hidden && !(event.target as Element).closest('.floating-nav,#navigation')) closeMenu(); }, { signal });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !nav.hidden) closeMenu(true); }, { signal });
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
  const destination = document.querySelector<HTMLElement>(link.hash);
  if (!destination) return;
  event.preventDefault();
  destination.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
  history.replaceState(null, '', link.hash);
  destination.tabIndex = -1; destination.focus({ preventScroll: true });
}, { signal }));

nav.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const items = [...nav.querySelectorAll<HTMLElement>('button,a[href]')];
  if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)?.focus(); }
  else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
}, { signal });
for (const link of document.querySelectorAll<HTMLElement>('footer nav a')) {
  const label = link.textContent?.trim() || ''; link.setAttribute('aria-label', label); link.replaceChildren();
  for (const [index, character] of [label].entries()) {
    const window = text('span', '', 'roll-window'), glyph = text('span', character === ' ' ? '\u00a0' : character, 'roll-glyph');
    window.ariaHidden = 'true'; glyph.dataset.glyph = glyph.textContent || ''; glyph.style.setProperty('--order', String(index)); window.append(glyph); link.append(window);
  }
}

const themeButton = element<HTMLButtonElement>('.theme-button');
function setTheme(light: boolean) {
  document.body.classList.toggle('light', light);
  themeButton.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  element<HTMLMetaElement>('meta[name="theme-color"]').content = light ? '#eeede9' : '#181719';
}
try { setTheme(localStorage.getItem('portfolio-theme') === 'light'); } catch { /* Private browsing may deny persistence. */ }
themeButton.addEventListener('click', () => {
  const light = !document.body.classList.contains('light'); setTheme(light);
  try { localStorage.setItem('portfolio-theme', light ? 'light' : 'dark'); } catch { /* The visual theme still works. */ }
}, { signal });

const projectDialog = element<HTMLDialogElement>('#project-dialog');
element('#projects').append(projectDialog);
const projectPanel = bindDialog(projectDialog, signal, false);
document.querySelectorAll<HTMLButtonElement>('[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    const project = projects.find(item => item.id === button.dataset.project)!;
    const fields = { title: project.title, category: project.category, description: project.description, challenge: project.challenge, approach: project.approach, note: `${project.note} ${project.screenshot ? 'Preview: genuine PATH sign-in screenshot from local audit evidence.' : 'A genuine project screenshot has not been supplied; the folder preview is an unfilled document surface.'}` };
    Object.entries(fields).forEach(([key, value]) => { element(`#project-${key}`).textContent = value; });
    element('#project-tags').replaceChildren(...project.tags.map(tag => text('span', tag)));
    const preview = element<HTMLImageElement>('#project-preview');
    preview.hidden = !project.screenshot; if (project.screenshot) preview.src = project.screenshot; else preview.removeAttribute('src');
    projectPanel.open(button);
    projectDialog.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
  }, { signal });
  const tilt = element<HTMLElement>('.folder-tilt', button);
  let box: DOMRect;
  const reset = () => { tilt.style.removeProperty('--tilt-x'); tilt.style.removeProperty('--tilt-y'); };
  button.addEventListener('pointerenter', () => { box = button.getBoundingClientRect(); }, { signal });
  button.addEventListener('pointermove', event => {
    if (!hover.matches || reduced.matches || event.pointerType === 'touch' || !box) return;
    tilt.style.setProperty('--tilt-x', `${Math.max(-3, Math.min(3, (0.5 - (event.clientY - box.top) / box.height) * 6))}deg`);
    tilt.style.setProperty('--tilt-y', `${Math.max(-3, Math.min(3, ((event.clientX - box.left) / box.width - 0.5) * 6))}deg`);
  }, { signal, passive: true });
  button.addEventListener('pointerleave', reset, { signal });
  button.addEventListener('blur', reset, { signal });
  reduced.addEventListener('change', reset, { signal });
});

let toastTimer: ReturnType<typeof setTimeout>;
function toast(message: string) {
  const node = element('.toast'); node.textContent = message; node.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { node.hidden = true; }, 4500);
}
element('.copy-email').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(portfolio.owner.email); toast('Email address copied.'); }
  catch { toast('Copy unavailable. Select the email address, or tap it to write.'); }
}, { signal });
const contactForm = element<HTMLFormElement>('#contact-form');
const contactStatus = element('#contact-status');
contactForm.addEventListener('input', () => {
  contactForm.querySelectorAll('[aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
  contactStatus.textContent = '';
}, { signal });
contactForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!contactForm.checkValidity()) {
    const invalid = contactForm.querySelector<HTMLInputElement>(':invalid');
    invalid?.setAttribute('aria-invalid', 'true'); invalid?.focus();
    contactStatus.textContent = 'Please add your name, a valid email address, and at least 10 characters about your idea.';
    return;
  }
  const data = new FormData(contactForm);
  try {
    const draft = createDraft(String(data.get('name')), String(data.get('email')), String(data.get('message')), portfolio.owner.email);
    window.location.href = draft;
    contactStatus.textContent = 'Your email app should open with a draft. If it doesn’t, use the email address on this page. Nothing has been sent.';
  } catch (error) { contactStatus.textContent = error instanceof Error ? error.message : 'Unable to create a draft. Please email me directly.'; }
}, { signal });

const assistantDialog = element<HTMLDialogElement>('#assistant-dialog');
const assistant = bindDialog(assistantDialog, signal);
const launcher = element<HTMLButtonElement>('.assistant-launcher');
const chatInput = element<HTMLInputElement>('#chat-input');
const messages = element('.chat-messages');
const sendButton = element<HTMLButtonElement>('#chat-form button');
const conversation: ConversationContext = {};
launcher.addEventListener('click', () => { assistant.open(launcher); chatInput.focus(); }, { signal });
function sendQuestion(question: string) {
  question = question.trim();
  if (!question) { chatInput.setCustomValidity('Please enter a question.'); chatInput.reportValidity(); return; }
  chatInput.setCustomValidity('');
  if (question.length > 500) { toast('Please keep your question under 500 characters.'); return; }
  element('.chat-welcome').hidden = true;
  for (const [role, content] of [['user', question], ['guide', answerQuestion(question, conversation)]]) {
    const message = text('p', '', `chat-message ${role}`);
    message.append(text('span', role === 'user' ? 'You' : 'Portfolio guide', 'chat-author'), document.createTextNode(content));
    messages.append(message);
  }
  while (messages.children.length > 50) messages.firstElementChild?.remove();
  chatInput.value = ''; sendButton.disabled = true;
  const scroll = element('.chat-scroll'); scroll.scrollTop = scroll.scrollHeight;
  chatInput.focus();
}
element<HTMLFormElement>('#chat-form').addEventListener('submit', event => { event.preventDefault(); sendQuestion(chatInput.value); }, { signal });
chatInput.addEventListener('input', () => { chatInput.setCustomValidity(''); sendButton.disabled = !chatInput.value.trim(); }, { signal });

const disposeCrowd = mountCrowd(element('#crowd'));
const disposeMotion = mountMotion();
const disposeSpotlight = mountSpotlight(element('.hero'));
const dispose = () => { closeMenu(); controller.abort(); clearTimeout(toastTimer); disposeCrowd(); disposeMotion(); disposeSpotlight(); };
window.addEventListener('pagehide', event => { if (!event.persisted) dispose(); }, { signal });
if (import.meta.hot) import.meta.hot.dispose(dispose);
