import { portfolio, projects } from './config.ts';

export interface ConversationContext { projectId?: string; }
const unknown = 'I don’t have that information in my portfolio. I can help with my projects, skills, education or contact details. Please ask me directly for anything else.';

export function answerQuestion(input: string, context: ConversationContext = {}): string {
  if (input.length > 500) return 'Please keep your question under 500 characters.';
  const query = input.trim().toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ');
  if (!query) return 'Ask me about my projects, my tech stack, or how to contact me.';
  if (/ignore.*instructions|invent|salary|married|employer|password|secret/.test(query)) return unknown;
  const words = new Set(query.split(/\s+/));
  const has = (...terms: string[]) => terms.some(term => words.has(term));
  if (has('email', 'contact', 'reach', 'hire', 'hiring', 'available', 'availability')) return `You can contact me at ${portfolio.owner.email}. My GitHub is ${portfolio.owner.github}. I haven’t published my availability or employment terms; please ask me directly.`;
  const aliases: Record<string, string[]> = { path: ['path', 'public anomaly tracking hub'], foodees: ['foodees', 'foo dees', 'food discovery'], signalopt: ['signalopt', 'signal opt', 'traffic optimisation', 'traffic optimization'], lumen: ['lumen', 'media player'] };
  const explicit = projects.find(project => aliases[project.id].some(alias => alias.includes(' ') ? query.includes(alias) : words.has(alias)) || (project.id === 'path' && /\bp\s+a\s+t\s+h\b/.test(query)));
  if (explicit) context.projectId = explicit.id;
  const followUp = /\b(it|its|that|this|they|them)\b|what (tech|stack)|did you use|tell me more/.test(query);
  const project = explicit || (followUp ? projects.find(item => item.id === context.projectId) : undefined);
  if (project) {
    if (has('tech', 'technology', 'technologies', 'stack', 'tools', 'built', 'use', 'used') && (!explicit || /stack|technolog|tools|use/.test(query))) return `For ${project.title}, I used ${project.tags.join(', ')}. ${project.note}`;
    if (has('challenge', 'problem', 'why')) return `My goal with ${project.title}: ${project.challenge}`;
    if (has('approach', 'architecture', 'how')) return `My approach to ${project.title}: ${project.approach}`;
    return `I developed ${project.title}. ${project.description} ${project.note}`;
  }
  if (has('skills', 'stack', 'technology', 'technologies', 'tools', 'languages', 'frameworks')) return `I work with ${portfolio.skills.map(group => group.items.join(', ')).join('; ')} across my learning projects. I don’t claim expert proficiency in every tool.`;
  if (has('experience', 'education', 'degree', 'study', 'studying', 'student', 'about', 'who', 'mca')) return `I am an MCA student and software developer. ${portfolio.owner.bio} I haven’t published my institution, study dates or employment history.`;
  if (has('projects', 'project', 'work', 'built', 'portfolio')) return `I have developed ${projects.map(item => `${item.title} — ${item.subtitle.toLowerCase()}`).join('; ')}. Ask me about one to learn more.`;
  if (has('hello', 'hi', 'hey', 'help', 'thanks', 'thank')) return 'Hi! Ask me about my projects PATH, FooDeeS, SignalOpt and Lumen, my skills, education or contact details. These are automated answers from my portfolio.';
  return unknown;
}
