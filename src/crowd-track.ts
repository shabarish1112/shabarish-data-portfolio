// Coordinates wrap only after the complete figure has left the viewport.
export function trackPosition(start: number, elapsed: number, speed: number, sceneWidth: number, figureWidth: number) {
  const span = sceneWidth + figureWidth * 2;
  return ((start * sceneWidth + elapsed * speed + figureWidth) % span + span) % span - figureWidth;
}
export function trackPeriod(speed: number, sceneWidth: number, figureWidth: number) {
  return (sceneWidth + figureWidth * 2) / Math.abs(speed);
}
