export function element<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const result = root.querySelector<T>(selector);
  if (!result) throw new Error(`Missing required element: ${selector}`);
  return result;
}

export function text(tag: string, value: string, className = ''): HTMLElement {
  const node = document.createElement(tag);
  node.textContent = value;
  node.className = className;
  return node;
}

export function bindDialog(dialog: HTMLDialogElement, signal: AbortSignal, modal = true) {
  let opener: HTMLElement | null = null;
  let closing = false;
  let animation: Animation | null = null;
  const open = (trigger: HTMLElement) => {
    opener = trigger;
    if (modal) { dialog.showModal(); document.documentElement.classList.add('dialog-open'); }
    else { dialog.show(); element<HTMLElement>('[data-close]', dialog).focus({ preventScroll: true }); }
  };
  const close = () => {
    if (!dialog.open || closing) return;
    closing = true;
    const finish = () => { dialog.close(); closing = false; };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else {
      animation = dialog.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(14px)' }], { duration: 180, easing: 'ease-in' });
      animation.finished.then(finish).catch(() => { closing = false; });
    }
  };
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); }, { signal });
  dialog.addEventListener('keydown', event => {
    if (!modal && event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(node => node.getClientRects().length > 0);
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }, { signal });
  signal.addEventListener('abort', () => {
    animation?.cancel();
    if (dialog.open) dialog.close();
    document.documentElement.classList.remove('dialog-open');
  }, { once: true });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
    }
  }, { signal });
  element('[data-close]', dialog).addEventListener('click', close, { signal });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('dialog-open');
    opener?.focus({ preventScroll: true });
  }, { signal });
  return { open, close };
}
