import { createIllustration } from './illustration.ts';
import { damping, repel } from './crowd-math.ts';
import { crowdLayers } from './crowd-composition.ts';
import { trackPosition } from './crowd-track.ts';

interface Figure { node: HTMLElement; anchor: number; centerX: number; centerY: number; width: number; depth: number; speed: number; x: number; y: number; }

export function mountCrowd(stage: HTMLElement) {
  const controller = new AbortController();
  const { signal } = controller;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 800px)');
  const figures: Figure[] = [];
  let visible = false, initialized = false, frame = 0, last = 0, time = 0;
  let pointer: { x: number; y: number } | null = null;
  let box = stage.getBoundingClientRect();
  let documentTop = box.top + scrollY;
  const central = stage.querySelector<HTMLElement>('.crowd-central')!;
  central.replaceChildren(createIllustration(0, true));
  const render = () => {
    figures.length = 0;
    stage.querySelectorAll<HTMLElement>('.crowd-layer').forEach((layer, depth) => {
      layer.replaceChildren();
      const placements = narrow.matches ? crowdLayers[depth].filter((_, index) => [0, 2, 4, 5, 7, 9].includes(index)) : crowdLayers[depth];
      placements.forEach((placement, index) => {
        const node = document.createElement('div'); node.className = 'crowd-character';
        node.dataset.figure = `${depth}-${index}`; node.style.left = `${placement.x * 100}%`;
        node.style.bottom = `${placement.bottom * 100}%`;
        node.style.width = narrow.matches ? `${placement.width * 170}%` : `${placement.width * 100}%`;
        const image = createIllustration(placement.art);
        if (placement.flip) image.style.transform = 'scaleX(-1)';
        node.append(image); layer.append(node);
        const speed = [0.202, 0.185, -0.115][depth] * (0.88 + (index * 7 % 9) * .03);
        figures.push({ node, anchor: placement.x, centerX: 0, centerY: 0, width: 0, depth: [.25, .55, 1][depth], speed, x: 0, y: 0 });
      });
    });
    measure();
  };
  function measure() {
    box = stage.getBoundingClientRect();
    documentTop = box.top + scrollY;
    figures.forEach(figure => {
      const bottom = parseFloat(getComputedStyle(figure.node).bottom) || 0;
      figure.width = figure.node.offsetWidth;
      figure.centerX = box.width * figure.anchor;
      figure.centerY = box.height - bottom - figure.node.offsetHeight * .77;
    });
  }
  function paint(dt: number) {
    const alpha = damping(dt, 6);
    const localPointer = pointer && { x: pointer.x - box.left, y: pointer.y + scrollY - documentTop };
    figures.forEach(figure => {
      const position = motion.matches ? figure.centerX : trackPosition(figure.anchor, time, figure.speed * box.width, box.width, figure.width);
      const response = motion.matches ? { x: 0, y: 0 } : repel(position, figure.centerY, localPointer, narrow.matches ? 100 : 170);
      figure.x += (response.x * figure.depth - figure.x) * alpha;
      figure.y += (response.y * figure.depth * .5 - figure.y) * alpha;
      const travel = position - figure.centerX;
      figure.node.style.transform = `translate3d(calc(-50% + ${(travel + figure.x).toFixed(2)}px),${figure.y.toFixed(2)}px,0)`;
    });
  }
  function tick(now: number) {
    if (motion.matches || document.hidden || !visible) { sync(); return; }
    const elapsed = Math.max(0, (now - (last || now)) / 1000); last = now; time += elapsed;
    const dt = Math.min(elapsed, .05);
    paint(dt); frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame); frame = 0; last = 0;
    const running = visible && !document.hidden && !motion.matches; stage.dataset.running = String(running);
    if (running) frame = requestAnimationFrame(tick);
    else if (motion.matches) { figures.forEach(figure => { figure.x = 0; figure.y = 0; }); paint(.05); }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !initialized) { render(); paint(0); initialized = true; }
    if (!visible) pointer = null;
    sync();
  }, { threshold: 0 });
  observer.observe(stage);
  const resize = new ResizeObserver(measure); resize.observe(stage);
  stage.addEventListener('pointerenter', measure, { signal });
  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || motion.matches) return;
    pointer = { x: event.clientX, y: event.clientY };
  }, { signal, passive: true });
  stage.addEventListener('pointerleave', () => { pointer = null; }, { signal });
  document.addEventListener('visibilitychange', sync, { signal }); motion.addEventListener('change', sync, { signal });
  narrow.addEventListener('change', () => { if (initialized) render(); sync(); }, { signal });
  return () => {
    controller.abort(); cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect();
    stage.querySelectorAll('.crowd-layer,.crowd-central').forEach(layer => layer.replaceChildren()); stage.dataset.running = 'false';
  };
}
