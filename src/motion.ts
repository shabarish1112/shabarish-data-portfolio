import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { element } from './dom.ts';

gsap.registerPlugin(ScrollTrigger);

export function mountMotion() {
  const media = gsap.matchMedia();
  const intro = element('.intro-sequence');
  const portrait = element('.shared-portrait');
  const heroAnchor = element('.hero-portrait-anchor');
  const aboutAnchor = element('.about-portrait-anchor');
  const rotation = element('.portrait-rotation');
  let active = '';
  const context = gsap.context(() => {
    document.querySelectorAll<HTMLElement>('main section[id]').forEach(section => {
      ScrollTrigger.create({
        trigger: section, start: 'top 45%', end: 'bottom 45%',
        onToggle: self => {
          if (!self.isActive || active === section.id) return;
          active = section.id;
          const labels: Record<string, string> = { home: 'Portfolio', about: 'About', skills: 'Tech stack', projects: 'Projects', experience: 'Experience', contact: 'Contact' };
          element('.nav-current').textContent = labels[active] || 'Portfolio';
          document.querySelectorAll('#navigation a[href^="#"]').forEach(link => {
            if (link.getAttribute('href') === `#${active}`) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
        },
      });
    });
  });

  media.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.headline-fragment', { yPercent: index => index % 3 ? 112 : -105, rotationX: index => index % 2 ? 78 : -78, transformPerspective: 900, opacity: 0, duration: 0.7, stagger: 0.028, ease: 'power3.out', clearProps: 'all' });
    gsap.from('.portrait-front-face', { rotationY: 80, scale: 0.92, opacity: 0, duration: 0.65, delay: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' });
    // The recording shows native section travel; do not add unsupported chip/node entrances.
  });

  media.add('(min-width: 1101px) and (prefers-reduced-motion: no-preference)', () => {
    let source = heroAnchor.getBoundingClientRect();
    let target = aboutAnchor.getBoundingClientRect();
    let sourceX = 0, sourceY = 0, targetX = 0, targetY = 0;
    portrait.classList.add('portrait-in-flight');
    document.body.append(portrait);
    const measure = () => {
      source = heroAnchor.getBoundingClientRect();
      target = aboutAnchor.getBoundingClientRect();
      // Capture document coordinates together; callbacks can run at a later scroll position.
      sourceX = source.left + window.scrollX; sourceY = source.top + window.scrollY;
      targetX = target.left + window.scrollX; targetY = target.top + window.scrollY;
      gsap.set(portrait, { width: source.width, height: source.height, transformOrigin: '0 0' });
    };
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);
    const timeline = gsap.timeline({
      scrollTrigger: { id: 'shared-portrait', trigger: '.hero', start: 'top top', endTrigger: '#about', end: 'center center', scrub: 0.6, invalidateOnRefresh: true },
    });
    timeline.fromTo(portrait,
      { x: () => sourceX, y: () => sourceY, scale: 1 },
      { x: () => targetX, scale: () => target.width / source.width, ease: 'none', duration: 1 }, 0);
    timeline.fromTo(portrait, { y: () => sourceY }, { y: () => targetY, duration: 1, ease: 'none' }, 0);
    // Live samples fit a smooth half-turn; the back face restores a frontal photograph.
    timeline.to(rotation, { rotationY: 180, rotationZ: 0, borderRadius:16, transformPerspective: 1200, duration: 1, ease: (progress: number) => progress * progress * (3 - 2 * progress) }, 0);
    return () => {
      ScrollTrigger.removeEventListener('refreshInit', measure);
      heroAnchor.append(portrait);
      portrait.classList.remove('portrait-in-flight');
      portrait.removeAttribute('style');
      rotation.removeAttribute('style');
    };
  });

  media.add('(max-width: 1100px)', () => {
    intro.classList.add('about-static');
    return () => intro.classList.remove('about-static');
  });

  media.add('(min-width: 1101px) and (prefers-reduced-motion: reduce)', () => {
    intro.classList.add('portrait-static-desktop');
    const place = (inAbout: boolean) => (inAbout ? aboutAnchor : heroAnchor).append(portrait);
    ScrollTrigger.create({ trigger: '#about', start: 'top 55%', onEnter: () => place(true), onLeaveBack: () => place(false), onRefresh: self => place(self.scroll() >= self.start) });
    return () => { place(false); intro.classList.remove('portrait-static-desktop'); };
  });

  // ScrollTrigger already refreshes on DOMContentLoaded, load and resize.
  return () => { media.revert(); context.revert(); };
}
