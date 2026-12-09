export interface Project {
  id: string; title: string; category: string; subtitle: string;
  description: string; tags: string[]; note: string; challenge: string; approach: string; screenshot: string | null;
}

export const portfolio = {
  owner: {
    name: 'Shabarish', wordmark: 'SHABARISH', role: 'MCA student & developer',
    email: 'shabarishsilli2002@gmail.com', github: 'https://github.com/shabarish1112',
    bio: 'I’m an MCA student exploring the space between software, data, and design. My projects range from public-fund anomaly screening and personalised food recommendations to traffic optimisation and local media experiences.',
    portrait: '/assets/shabarish-portrait.svg' as string | null,
  },
  skills: [
    { title: 'AI & Machine Learning', description: 'Patterns, predictions & practical experiments.', items: ['Python', 'Machine learning', 'Scikit-learn', 'LinUCB', 'Anomaly detection', 'Pandas', 'NumPy'] },
    { title: 'Languages & Frameworks', description: 'From an idea to an interface and an API.', items: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'FastAPI', 'Flutter', 'HTML & CSS'] },
    { title: 'Tools, Databases & Cloud', description: 'The foundations behind the experience.', items: ['Git & GitHub', 'MongoDB', 'SQLite', 'Figma', 'Vercel', 'SciPy', 'REST APIs', 'Vite', 'GSAP', 'Playwright', 'ESLint'] },
  ],
  // Project practice, not an employment history. Dates and employers were not supplied.
  experience: [
    { label: 'Learning', title: 'Master of Computer Applications', detail: 'Learning through practical software projects. Institution and study dates are not published.' },
    { label: 'Full-stack', title: 'Connected product experiences', detail: 'Customer, partner and admin workflows in FooDeeS, with contextual recommendations.' },
    { label: 'Data science', title: 'Patterns worth investigating', detail: 'Public-fund anomaly screening in PATH, with human review and research safeguards.' },
    { label: 'Optimisation', title: 'A mathematical point of view', detail: 'LP and MILP traffic signal experiments in SignalOpt using synthetic networks.' },
    { label: 'Desktop & media', title: 'Software beyond the browser', detail: 'Local hosting, playback continuity and update workflows in Lumen.' },
  ],
  assistant: { mode: 'local' as const, llmEnabled: false },
  contact: { mode: 'email-draft' as const, endpoint: null },
};

export const projects: Project[] = [
  { id: 'path', screenshot: '/assets/projects/path-login.webp', title: 'P.A.T.H.', category: 'DATA SCIENCE / FULL-STACK', subtitle: 'Public-fund anomaly screening', description: 'Public Anomaly Tracking Hub is a research platform for screening unusual public-fund transactions. It brings anomaly signals, source evidence, and investigation workflows into one place for human review.', tags: ['Python', 'React', 'MongoDB', 'Anomaly detection'], note: 'An unusual transaction is a signal for review, not a declaration of fraud. The models are research tools.', challenge: 'Help investigators navigate unusual existing transactions without turning model scores into unsupported fraud findings.', approach: 'Combine anomaly screening, source evidence and scoped investigation workflows. Keep human review central to the decision.' },
  { id: 'foodees', screenshot: null, title: 'FooDeeS', category: 'RECOMMENDATIONS / WEB APPLICATION', subtitle: 'Personalised food discovery', description: 'A food discovery and booking project connecting customer, partner, and admin experiences. A LinUCB contextual bandit explores personalised recommendations using preferences and attributed feedback.', tags: ['Node.js', 'MongoDB', 'Python', 'LinUCB'], note: 'Recommendation experiments used synthetic demonstration activity. No real-customer performance claims are made.', challenge: 'Connect discovery, bookings and feedback while exploring recommendations that can adapt to user preferences.', approach: 'Use contextual bandit ranking with eligibility filtering and attributed feedback, alongside role-specific application workflows.' },
  { id: 'signalopt', screenshot: null, title: 'SignalOpt', category: 'OPERATIONS RESEARCH / OPTIMISATION', subtitle: 'Traffic signal optimisation', description: 'A research workbench for traffic signal timing. Directed road networks, linear and mixed-integer programming, and independent constraint checks help compare fixed-cycle plans on reproducible junction and corridor examples.', tags: ['React', 'FastAPI', 'SciPy HiGHS', 'LP / MILP'], note: 'Experiments use synthetic networks and traffic inputs. Results are not field validation.', challenge: 'Compare signal plans using transparent mathematical assumptions and reproducible traffic scenarios.', approach: 'Model traffic as directed networks, solve timing plans with LP/MILP and independently check queues, constraints and conservation.' },
  { id: 'lumen', screenshot: null, title: 'Lumen', category: 'DESKTOP / LOCAL MEDIA', subtitle: 'A local media experience', description: 'A local media project built around a Jellyfin host and viewer experience. Work included series playback, episode queues, QR access, a native player bridge, and a verified update workflow.', tags: ['Python', 'JavaScript', 'Jellyfin', 'SQLite'], note: 'A personal software project. Device compatibility depends on the host, network, and playback environment.', challenge: 'Make a local media collection easier to reach and preserve continuity between episodes and playback sessions.', approach: 'Connect host and viewer surfaces with QR access, episode queues, a player bridge and manifest-verified updates.' },
];
