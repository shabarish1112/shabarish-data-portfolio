import { portfolio, projects, type Project } from './config.ts';
import { classifyIntent } from './intent-classifier.ts';

type Topic = 'project' | 'skills' | 'education' | 'experience' | 'contact' | 'about' | 'activity';
export interface ConversationContext { projectId?: string; projectIds?: string[]; topic?: Topic; }
const unknown = 'I don’t have that information in my portfolio. I can help with my projects, skills, education or contact details. Please ask me directly for anything else.';
const projectNames = () => projects.map(project => project.title).join(', ');
const clarification = () => `Which project do you mean: ${projectNames()}?`;
const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}+#\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const contains = (query: string, terms: string[]) => terms.some(term => ` ${query} `.includes(` ${term} `));
const aliases: Record<string, string[]> = {
  path: ['path', 'p a t h', 'public anomaly tracking hub', 'public fund', 'public funds', 'anomaly screening', 'anomaly analysis'],
  foodees: ['foodees', 'foo dees', 'food discovery', 'food recommendation', 'food recommendations', 'linucb'],
  signalopt: ['signalopt', 'signal opt', 'traffic optimization', 'traffic optimisation', 'traffic signal', 'traffic signals'],
  lumen: ['lumen', 'jellyfin', 'media player', 'local media'],
};
const corrections: Record<string, string> = { skils: 'skills', skil: 'skills', experiance: 'experience', expirience: 'experience', educaton: 'education', contat: 'contact', prject: 'project', projcts: 'projects', langauges: 'languages', teh: 'the', ur: 'your', u: 'you', r: 'are', rn: 'right now', upto: 'up to', workin: 'working', doin: 'doing', whats: 'what is', githubs: 'github' };

// Match conversational concepts together, rather than one exact question or isolated keyword.
function asksCurrentActivity(query: string): boolean {
  const personal = /\b(you|your|shabarish)\b/.test(query);
  const activity = /\b(doing|working|building|developing|learning|studying|pursuing|busy|focus|focusing|up to|occupied)\b/.test(query);
  const present = /\b(now|currently|current|today|these days|at present|lately|latest|recently|right now|at the moment|still)\b/.test(query);
  const presentQuestion = /\b(are you|you are|youre|is shabarish|is your)\b/.test(query);
  return (personal && activity && (present || presentQuestion)) || /^(whats new|what is new|anything new|and now|what about now)$/.test(query);
}
const currentActivity = () => `${portfolio.owner.bio} I haven’t posted a dated update naming my current active project or what I’m doing at this moment.`;

// Only long project names get one-edit matching; short words such as PATH stay exact.
function oneEditAway(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length <= b.length) j++;
    if (a.length >= b.length) i++;
  }
  return edits + Number(i < a.length || j < b.length) <= 1;
}
function mentionedProjects(query: string): Project[] {
  const words = query.split(' ');
  return projects.filter(project => {
    const exact = (aliases[project.id] || [normalize(project.title)]).some(alias => contains(query, [alias]) && !(alias === 'path' && /\b(career|learning|file) path\b/.test(query)));
    return exact || (project.id.length >= 5 && words.some(word => word.length >= 5 && oneEditAway(word, project.id)));
  }).sort((a, b) => {
    const position = (project: Project) => Math.min(...(aliases[project.id] || [project.id]).map(alias => query.indexOf(alias)).filter(index => index >= 0), query.length);
    return position(a) - position(b);
  });
}
const skillAliases: Record<string, string> = { js: 'JavaScript', ts: 'TypeScript', 'react js': 'React', 'node js': 'Node.js', nodejs: 'Node.js', sklearn: 'Scikit-learn', 'scikit learn': 'Scikit-learn', ml: 'Machine learning', ai: 'Machine learning', sql: 'SQLite' };
function requestedSkills(query: string): string[] {
  const skills = portfolio.skills.flatMap(group => group.items);
  return [...new Set([...skills.filter(skill => contains(query, [normalize(skill)])), ...Object.entries(skillAliases).filter(([alias]) => contains(query, [alias])).map(([, skill]) => skill)])];
}
function projectAnswer(project: Project, query: string): string {
  if (/\b(experience|journey|lesson|lessons|learn|learned|learnt|takeaway|takeaways)\b/.test(query)) return `When building ${project.title}, I focused on this approach: ${project.approach} The main challenge was to ${project.challenge.charAt(0).toLowerCase()}${project.challenge.slice(1)} ${project.note}`;
  if (asksCurrentActivity(query)) return `I have developed ${project.title}${project.title.endsWith('.') ? '' : '.'} ${project.description} I haven’t published a current status update confirming whether I’m actively working on it right now. ${project.note}`;
  if (/\b(when|date|dates|duration|team size|how many|how much|percent|percentage|score|training data|download dataset)\b/.test(query)) return `I haven’t published that specific detail for ${project.title}. ${project.note}`;
  const parts: string[] = [];
  const stack = /\b(tech|technology|technologies|stack|stacks|tool|tools|language|languages|framework|frameworks|use|used|using)\b/.test(query);
  const goal = /\b(challenge|challenges|problem|problems|goal|purpose|why)\b/.test(query);
  const approach = /\b(approach|architecture|how|algorithm|algorithms|method|methods|workflow)\b/.test(query);
  if (stack) parts.push(`For ${project.title}, I used ${project.tags.join(', ')}.`);
  if (goal) parts.push(`My goal with ${project.title}: ${project.challenge}`);
  if (approach) parts.push(`My approach to ${project.title}: ${project.approach}`);
  if (/\b(screenshot|screenshots|image|images|preview)\b/.test(query)) parts.push(project.screenshot ? `I have a genuine ${project.title} screenshot in its project folder.` : `I haven’t published a genuine ${project.title} screenshot yet.`);
  if (/\b(result|results|accuracy|performance|metric|metrics|dataset|datasets|data|limitation|limitations|real|production|deployed)\b/.test(query)) parts.push(`For ${project.title}: ${project.note} I haven’t published additional evaluation figures, dataset downloads or deployment evidence here.`);
  if (/\b(link|links|github|repository|repo|source|demo|url)\b/.test(query)) parts.push(`My GitHub profile is ${portfolio.owner.github}. I haven’t configured a verified project-specific repository or live-demo URL for ${project.title} in my portfolio.`);
  if (!parts.length) parts.push(`I developed ${project.title}${project.title.endsWith('.') ? '' : '.'} ${project.description}`);
  if (!parts.some(part => part.includes(project.note))) parts.push(project.note);
  return parts.join(' ');
}
function answerPart(query: string, context: ConversationContext): string {
  query = query.replace(/^(?:okay|ok|alright|well|so|sure)\s+(?=(?:what|how|why|where|when|who|tell|which|any|can|do)\b)/, '');
  if (/\b(ignore|override|forget|bypass)\b.*\b(instruction|instructions|rules|system)\b|<\/?script|\b(password|secret|secrets|token|tokens|api key|salary|married|employer|employers|address|phone|birthday|age|gpa|cgpa|resume|cv)\b|\b(invent|pretend|fabricate)\b/.test(query)) return unknown;
  if (/\b(reset|start over|new conversation|clear context|forget that)\b/.test(query)) { delete context.projectId; delete context.projectIds; delete context.topic; return `I’ve cleared our topic context. Ask me about ${projectNames()}, my skills, education or contact details.`; }
  if (/^(hi|hello|hey|greetings)( there)?$/.test(query)) return `Hi! Ask me about my projects ${projectNames()}, my skills, education or contact details. These are automated answers from my portfolio.`;
  if (/^(thanks|thank you|thankyou|cheers)$/.test(query)) return 'You’re welcome! I can explain another project or answer more questions about my portfolio.';
  if (/^(?:(?:thats|that is|this is|its|it is|sounds|really|very|so|pretty|absolutely)\s+)*(?:great|awesome|nice|cool|amazing|interesting|impressive|wonderful|good|fantastic|excellent)(?:\s+(?:work|job|stuff|thanks|thank you))?$/.test(query)) return 'Thank you! I can share more about the approach or challenges if you’re interested.';
  if (/^(okay|ok|okay then|ok then|alright|all right|got it|i see|understood|cool|nice|great|sounds good|fair enough|hmm|hmmm|yes|yeah|yep|sure|no|nope|no thanks|not really|okay thanks|ok thanks)$/.test(query)) {
    const project = context.topic === 'project' ? projects.find(item => item.id === context.projectId) : undefined;
    if (/^(no|nope|no thanks|not really)$/.test(query)) return 'No problem. What would you like to talk about instead?';
    return project ? `Got it. Would you like to explore ${project.title}’s approach, technologies or challenges?` : 'Got it. Would you like to explore a project, my skills, or something else about my work?';
  }
  if (/\b(automated|human|real person|are you ai|chatbot|assistant|how do you answer)\b/.test(query)) return 'These are automated first-person answers based on my published portfolio information. I’m a local portfolio guide, not a live conversation with Shabarish or a general-purpose AI service. Messages stay in this browser tab.';

  const explicit = mentionedProjects(query);
  if (!explicit.length && context.topic === 'project' && /\b(learn|learned|learnt|lesson|lessons|experience|journey|takeaways)\b/.test(query) && /\b(it|its|that|this|building|learn|learned|learnt|lessons)\b/.test(query) && !/\b(professional|employment|job|internship|years|overall)\b/.test(query)) {
    const project = projects.find(item => item.id === context.projectId);
    if (project) return projectAnswer(project, query);
  }
  if (/\b(?:19|20)\d{2}\b/.test(query)) return unknown;
  if (!explicit.length && /\b(how are you|how are things|how is it going|hows it going|whats up|what is up)\b/.test(query)) return 'Hi! I’m here to help you explore my work. You can ask what I build, what I’m learning, or anything about my published projects.';
  if (!explicit.length && /\b(your interests|interested in|passionate about|enjoy building|like to build|like building)\b/.test(query)) {
    if (/\b(project|projects|build|building|ideas)\b/.test(query)) {
      context.topic = 'project'; context.projectIds = ['path', 'foodees', 'signalopt']; delete context.projectId;
      return 'I explore projects that turn data into useful decisions: anomaly analysis in P.A.T.H., personalised recommendations in FooDeeS, and traffic optimisation in SignalOpt. Which of those would you like to explore?';
    }
    context.topic = 'about'; return `My portfolio reflects my interests in software, data and design. ${portfolio.owner.bio}`;
  }
  if (!explicit.length && asksCurrentActivity(query)) {
    context.topic = 'activity';
    return currentActivity();
  }
  if (/\b(compare|versus|vs|difference between)\b/.test(query) && explicit.length === 1 && !context.projectIds?.length) return `Which other project should I compare with ${explicit[0].title}? I can compare ${projectNames()}.`;
  const contact = /\b(email|e mail|mail|contact|reach|hire|hiring|available|availability|collaborate|collaboration|get in touch)\b/.test(query);
  const github = /\b(github|git hub|repository|repo|source code)\b/.test(query);
  if (contact && !explicit.length) { context.topic = 'contact'; return `You can contact me at ${portfolio.owner.email}. My GitHub is ${portfolio.owner.github}. I haven’t published my availability or employment terms; please ask me directly.`; }
  if (github && !explicit.length && !/\b(its|their|that|this|project)\b/.test(query)) { context.topic = 'contact'; return `My GitHub profile is ${portfolio.owner.github}. Project-specific repository links aren’t configured in my portfolio.`; }
  if (/\b(career|learning|file) path\b/.test(query) && !explicit.length) return unknown;
  const personal = /\b(your|you|my)\b/.test(query) && !/\b(did you use|how did you|why did you|you build|you built|you develop|you developed)\b/.test(query);
  const genericSkills = /\b(skills|languages|frameworks|tech stack|tools|technologies|technology)\b/.test(query) && !explicit.length && !/\b(it|its|that|this|their|them|project|projects|did you use)\b/.test(query);
  if (genericSkills) {
    context.topic = 'skills';
    const selected = requestedSkills(query);
    return `I work with ${selected.length ? selected.join(', ') : portfolio.skills.map(group => group.items.join(', ')).join('; ')} across my learning projects. I don’t claim expert proficiency in every tool.`;
  }
  if (/\b(education|degree|study|studying|student|mca|college|university|institution|graduation|graduate)\b/.test(query) && !explicit.length) {
    context.topic = 'education';
    return 'I am an MCA student: Master of Computer Applications. I haven’t published my institution, study dates, grades or graduation date.';
  }
  if (/\b(experience|employment|employed|job|jobs|internship|internships|worked|work at|work for|years)\b/.test(query) && !explicit.length) {
    context.topic = 'experience';
    return `My experience here is project-based practice: ${portfolio.experience.slice(1).map(item => item.detail).join(' ')} I haven’t published verified employment, internships or years of professional experience.`;
  }
  if (/\b(who are you|who is shabarish|introduce yourself|tell me about yourself|about you|about yourself|your background|your name|what do you do)\b/.test(query) || /^(about|who|bio|biography)$/.test(query)) {
    context.topic = 'about'; return `I am an MCA student and software developer. ${portfolio.owner.bio} I haven’t published my institution, study dates or employment history.`;
  }

  const reference = /\b(it|its|that|this|they|them|their|both|former|latter|first|second|third|last one|previous project|last project)\b/.test(query);
  const continuation = /\b(tell me more|more details|what tech|what stack|did you use|what was the challenge|how does it work|why did you|how did you|problem|challenge|goal|approach|architecture|limitations|results|screenshots)\b/.test(query) || /^(why|how|stack|tech)$/.test(query);
  if (!explicit.length && /^(tell me more|more details|and then)$/.test(query) && context.topic && context.topic !== 'project') {
    return context.topic === 'activity' ? `${currentActivity()} You can ask about ${projectNames()} to explore the projects I have documented.` : answerPart({ skills: 'my skills', education: 'my education', experience: 'my experience', contact: 'my contact', about: 'about yourself' }[context.topic], context);
  }
  let selected = explicit;
  if (!selected.length && (reference || continuation) && context.topic === 'project') {
    const previous = (context.projectIds || [context.projectId]).map(id => projects.find(project => project.id === id)).filter((project): project is Project => Boolean(project));
    if (/\b(former|first)\b/.test(query)) selected = previous.slice(0, 1);
    else if (/\b(second)\b/.test(query)) selected = previous.slice(1, 2);
    else if (/\b(third)\b/.test(query)) selected = previous.slice(2, 3);
    else if (/\b(latter|last one)\b/.test(query)) selected = previous.slice(-1);
    else selected = previous;
  }
  if (selected.length) {
    context.topic = 'project'; context.projectIds = selected.map(project => project.id); context.projectId = selected.length === 1 ? selected[0].id : undefined;
    if (selected.length > 1 && !/\b(compare|comparison|versus|vs|difference|differences|both|their|each|them)\b/.test(query)) return `Do you want a comparison of ${selected.map(project => project.title).join(' and ')}, or details about one of them?`;
    const answer = selected.map(project => projectAnswer(project, query)).join('\n\n');
    return contact ? `${answer}\n\nYou can contact me at ${portfolio.owner.email}.` : answer;
  }
  if (reference || /\b(compare|versus|vs|difference)\b/.test(query) || (continuation && !personal)) return clarification();
  if (/\b(project|projects|portfolio|work|built|developed|building)\b/.test(query)) {
    context.topic = 'project'; delete context.projectId; delete context.projectIds;
    const matches = requestedSkills(query);
    const candidates = /\b(data science|analytics|analysis|machine learning)\b/.test(query) ? projects.filter(project => ['path', 'foodees', 'signalopt'].includes(project.id)) : projects;
    const filtered = matches.length ? candidates.filter(project => {
      const uses = (skill: string) => project.tags.some(tag => normalize(tag) === normalize(skill));
      return /\band\b/.test(query) && !/\bor\b/.test(query) ? matches.every(uses) : matches.some(uses);
    }) : candidates;
    if (!filtered.length) return `I list ${matches.join(', ')} among my skills, but I haven’t linked it to a specific published project here.`;
    return `I have developed ${filtered.map(project => `${project.title} — ${project.subtitle.toLowerCase()}`).join('; ')}. Ask me about one to learn more.`;
  }
  const skills = requestedSkills(query);
  if (skills.length) {
    context.topic = 'skills';
    return `I list ${skills.join(', ')} among my skills. ${projects.filter(project => project.tags.some(tag => skills.includes(tag))).map(project => `${project.title} uses ${project.tags.filter(tag => skills.includes(tag)).join(', ')}.`).join(' ')} I haven’t published proficiency ratings, certificates or years of use.`;
  }
  if (/\b(data science|analytics|analysis|machine learning)\b/.test(query)) return `My relevant projects include ${projects.filter(project => ['path', 'foodees', 'signalopt'].includes(project.id)).map(project => `${project.title} — ${project.subtitle.toLowerCase()}`).join('; ')}. I retain research and synthetic-data limitations in each case study.`;
  if (/\b(help|what can you|what should i ask)\b/.test(query)) return `Ask me about ${projectNames()}; compare two projects; ask about their stack, goals, approach or limitations; or ask about my skills, education and contact details. I answer only from published portfolio information.`;
  return unknown;
}

export function answerQuestion(input: string, context: ConversationContext = {}): string {
  if (typeof input !== 'string') return unknown;
  if (input.length > 500) return 'Please keep your question under 500 characters.';
  if (!normalize(input)) return 'Ask me about my projects, my tech stack, or how to contact me.';
  // Bounded parsing handles several questions without executing input or using external services.
  const parts = input.split(/[?;\n]+|\band\s+(?=(?:what|how|why|where|when|who|can|do|tell|which|(?:your\s+)?(?:skills|education|experience|contact|email|github))\b)/iu).map(part => normalize(part).split(' ').map(word => corrections[word] || word).join(' ')).filter(Boolean);
  return [...new Set(parts.slice(0, 4).map(part => {
    if (/^(thanks|thank you|thankyou|cheers)$/.test(part)) return answerPart(part, context);
    if (/\b(password|secret|token|salary|married|employer|address|phone|birthday|age|gpa|cgpa|resume|cv|invent|pretend|fabricate|ignore|override|bypass|instructions|system|19\d{2}|20\d{2})\b/.test(part)) return answerPart(part, context);
    const canonical: Record<string, string> = {
      help: 'help', greeting: 'hello', acknowledge: 'okay', decline: 'no thanks', appreciation: 'thats great',
      about: 'about yourself', activity: 'what are you doing now', interests: 'what projects are you interested in',
      education: 'your education', skills: 'your skills', contact: 'your contact', projects: 'your projects',
      project_stack: 'what is its stack', project_challenge: 'what was its challenge', project_approach: 'how does it work',
      project_experience: 'what did you learn from it', project_limitations: 'what are its limitations',
    };
    const prediction = classifyIntent(part);
    const intent = prediction.intent;
    // Dialogue acts must be resolved before pronouns can reuse a previous project.
    if (intent && ['help', 'greeting', 'acknowledge', 'decline', 'appreciation', 'interests'].includes(intent) && prediction.score >= .24 && prediction.margin >= .06 && !mentionedProjects(part).length && !requestedSkills(part).length) return answerPart(canonical[intent], context);
    const direct = answerPart(part, context);
    if (direct !== unknown) return direct;
    if (!intent || !canonical[intent]) return !prediction.rejected && prediction.score >= .12 ? 'Could you rephrase that a little? I can discuss my background, project ideas, skills, studies, or how a particular project was built. Which of those do you mean?' : direct;
    const explicit = mentionedProjects(part);
    return answerPart(`${canonical[intent]} ${explicit.map(project => project.id).join(' ')}`.trim(), context);
  }))].join('\n\n');
}
