export function seededPhase(index: number) { return ((index * 137.508) % 360) * Math.PI / 180; }
export function damping(dt: number, stiffness = 7) { return 1 - Math.exp(-Math.max(0, Math.min(dt, 0.05)) * stiffness); }
export function repel(x: number, y: number, pointer: { x: number; y: number } | null, radius = 150) {
  if (!pointer) return { x: 0, y: 0 };
  const dx = x - pointer.x, dy = y - pointer.y;
  const distance = Math.hypot(dx, dy);
  const force = Math.max(0, 1 - distance / radius) ** 2;
  return { x: (distance ? dx / distance : 1) * force * 55, y: (distance ? dy / distance : 0) * force * 12 };
}
