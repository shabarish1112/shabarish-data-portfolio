import { portfolio, projects } from './config.ts';
import { element, text } from './dom.ts';

export function renderContent() {
  document.querySelectorAll<HTMLAnchorElement>('[data-github]').forEach(link => { link.href = portfolio.owner.github; });
  document.querySelectorAll<HTMLAnchorElement>('[data-email]').forEach(link => { link.href = `mailto:${portfolio.owner.email}`; link.textContent = `${portfolio.owner.email} ↗`; });
  element('[data-bio]').textContent = portfolio.owner.bio;
  document.querySelectorAll('.year').forEach(node => { node.textContent = String(new Date().getFullYear()); });
  const front = element<HTMLImageElement>('.portrait-rotation img'); front.className = 'portrait-front-face';
  const back = front.cloneNode(true) as HTMLImageElement; back.className = 'portrait-back-face'; back.removeAttribute('fetchpriority'); front.after(back);
  const mobile = front.cloneNode(true) as HTMLImageElement; mobile.className = 'mobile-portrait'; mobile.removeAttribute('fetchpriority');
  element('.about-portrait-anchor').append(mobile);
  if (portfolio.owner.portrait) {
    document.querySelectorAll<HTMLImageElement>('.portrait-rotation img,.mobile-portrait').forEach(image => { image.src = portfolio.owner.portrait!; image.alt = `Portrait of ${portfolio.owner.name}`; });
    element('.shared-portrait').setAttribute('aria-label', `Portrait of ${portfolio.owner.name}`);
    element('.portrait-caption').hidden = true;
  }
  document.querySelectorAll('.headline-word').forEach(word => {
    const letters = [...(word.textContent || '')].map(letter => {
      const clip = text('span', '', 'headline-clip'); clip.setAttribute('aria-hidden', 'true');
      clip.append(text('span', letter, 'headline-fragment')); return clip;
    });
    word.replaceChildren(...letters);
  });
  element('#skills-content').replaceChildren(...portfolio.skills.map((group, index) => {
    const step = text('div', '', 'skill-step');
    const article = document.createElement('article'); article.className = 'skill-group';
    article.append(text('h3', group.title), text('p', group.description));
    const tags = text('div', '', 'tags'); group.items.forEach(skill => tags.append(text('span', skill)));
    article.append(tags); step.append(article); step.dataset.group = String(index); return step;
  }));
  element('#project-content').replaceChildren(...projects.map((project, index) => {
    const card = text('article', '', 'project-card');
    const button = document.createElement('button'); button.className = 'project'; button.dataset.project = project.id;
    button.setAttribute('aria-haspopup', 'dialog');
    const tilt = text('span', '', 'folder-tilt'); const visual = text('span', '', 'folder-visual');
    visual.append(text('span', '', 'folder-rear'), text('span', '', 'folder-tab'), text('span', '', 'paper paper-back'));
    const middle = text('span', '', 'paper paper-middle');
    for (let i = 0; i < 5; i++) middle.append(document.createElement('i'));
    const front = text('span', '', 'paper paper-front');
    if (project.screenshot) {
      const preview = document.createElement('img'); preview.alt = ''; preview.width = 960; preview.height = 667;
      preview.src = project.screenshot; preview.loading = 'lazy'; preview.className = 'document-preview'; front.append(preview);
    } else {
      const missing = text('span', '', 'document-unavailable');
      missing.title = 'Project screenshot not supplied'; front.append(missing);
    }
    const face = text('span', '', 'folder-face'); face.append(text('span', project.title, 'folder-title'), text('span', '↗', 'project-arrow'));
    visual.append(middle, front, face); tilt.append(visual); button.append(tilt);
    const meta = text('div', '', 'project-meta'); meta.append(text('span', project.subtitle), text('span', index === 0 ? 'Read case study ↗' : 'View project ↗', 'project-meta-action'));
    button.append(meta); card.append(button); return card;
  }));
  element('#timeline-content').replaceChildren(...portfolio.experience.map(item => {
    const li = document.createElement('li'); li.tabIndex = 0;
    li.append(text('span', item.label, 'timeline-label'), text('h3', item.title), text('p', item.detail)); return li;
  }));
}
