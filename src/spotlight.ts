import { portfolio, projects } from './config.ts';

export function mountSpotlight(hero: HTMLElement) {
  const controller = new AbortController(), { signal } = controller;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const layer = document.createElement('div'); layer.className = 'hero-code-background spotlight'; layer.ariaHidden = 'true';
  const canvas = document.createElement('canvas'); layer.append(canvas); hero.prepend(layer);
  const ctx = canvas.getContext('2d'); if (!ctx) return () => { layer.remove(); };
  const lines = JSON.stringify({ name: portfolio.owner.name, role: portfolio.owner.role, projects: projects.map(p => ({ name: p.title, stack: p.tags })), skills: portfolio.skills.map(s => s.items) }, null, 2).split('\n');
  let width = 0, height = 0, top = 0, frame = 0, visible = false;
  let x = -600, y = -600, targetX = -600, targetY = -600;
  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.font = '13px "Space Grotesk", monospace';
    const light = document.body.classList.contains('light');
    const ink = light ? '35,35,30' : '245,244,240';
    const radius = Math.min(320, width * .28);
    for (let column = 0; column < 3; column++) {
      for (let row = 0; row < Math.ceil(height / 22); row++) {
        const px = column * width / 3 + 12, py = row * 22 + 16;
        const distance = Math.hypot(px + width / 6 - x, py - y);
        const alpha = .025 + (fine.matches ? Math.max(0, 1 - distance / radius) * .15 : 0);
        ctx.fillStyle = `rgba(${ink},${alpha})`; ctx.fillText(lines[(row + column * 7) % lines.length], px, py, width / 3 - 20);
      }
    }
  }
  function tick() {
    frame = 0;
    if (!visible || document.hidden) return;
    x += (targetX - x) * .18; y += (targetY - y) * .18; draw();
    if (Math.hypot(targetX - x, targetY - y) > .4) frame = requestAnimationFrame(tick);
  }
  function schedule() {
    if (reduced.matches) { x = targetX; y = targetY; draw(); }
    else if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resize() {
    const rect = hero.getBoundingClientRect(); width = rect.width; height = rect.height; top = rect.top + scrollY;
    const ratio = Math.min(devicePixelRatio, 2); canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0); draw();
  }
  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(hero);
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) schedule(); else { cancelAnimationFrame(frame); frame = 0; } }); observer.observe(hero);
  hero.addEventListener('pointermove', event => { if (event.pointerType === 'touch' || !fine.matches) return; targetX = event.clientX; targetY = event.clientY + scrollY - top; schedule(); }, { signal, passive: true });
  hero.addEventListener('pointerleave', () => { targetX = -600; targetY = -600; schedule(); }, { signal });
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(frame); frame = 0; if (!document.hidden) schedule(); }, { signal });
  reduced.addEventListener('change', schedule, { signal }); fine.addEventListener('change', resize, { signal });
  const theme = new MutationObserver(draw); theme.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  resize();
  return () => { controller.abort(); cancelAnimationFrame(frame); resizeObserver.disconnect(); observer.disconnect(); theme.disconnect(); layer.remove(); };
}
