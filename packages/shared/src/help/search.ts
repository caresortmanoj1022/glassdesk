import { PERMISSIONS, type Permission } from '../permissions';
import { HELP_ARTICLES, HELP_SUGGESTIONS, type HelpArticle } from './articles';

/** Words that say nothing about the topic. */
const STOP_WORDS = new Set(
  (
    'a an and are at be by can could did do does for from get got have how i if in is it its me my of on or our ' +
    'should so the there this that to was we what when where which who why will with would you your want need ' +
    'please help some any just one am im'
  ).split(' '),
);

/**
 * Words people use for the same thing, mapped to one word. Keys and values are stems
 * (after `stem`), so "invoices", "invoiced" and "bill" all meet at "invoic".
 */
const SAME_AS: Record<string, string> = {
  bill: 'invoic',
  paid: 'payment',
  pay: 'payment',
  remov: 'delet',
  eras: 'delet',
  staff: 'user',
  employe: 'user',
  worker: 'user',
  appoint: 'book',
  appointment: 'book',
  client: 'customer',
  car: 'vehicl',
  truck: 'vehicl',
  auto: 'vehicl',
  passcod: 'password',
  qbo: 'quickbook',
  location: 'shop',
  branch: 'shop',
  store: 'shop',
  inventory: 'stock',
  item: 'part',
  product: 'part',
  purchas: 'order',
  tax: 'gst',
  pictur: 'photo',
  pic: 'photo',
  imag: 'photo',
  export: 'download',
  csv: 'download',
  excel: 'download',
  spreadsheet: 'download',
  migrat: 'import',
  undelet: 'restor',
  recover: 'restor',
  updat: 'edit',
  modify: 'edit',
  correct: 'edit',
  fix: 'edit',
  creat: 'add',
  new: 'add',
  mak: 'add',
  transfer: 'mov',
  shift: 'mov',
  cost: 'pric',
  owe: 'ow',
  owing: 'ow',
  unpaid: 'ow',
  balanc: 'ow',
  outstand: 'ow',
  lat: 'overdu',
  finish: 'complet',
  don: 'complet',
  pdf: 'print',
  find: 'search',
  look: 'search',
  lookup: 'search',
  login: 'sign',
  logout: 'sign',
  windshield: 'glass',
  windscreen: 'glass',
};

function stem(word: string): string {
  let w = word;
  if (w.length > 4 && w.endsWith('ies')) w = `${w.slice(0, -3)}y`;
  else if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 3 && w.endsWith('e')) w = w.slice(0, -1);
  return w;
}

/** Lower-case words, stop words dropped, stemmed and folded onto one word per meaning. */
export function helpTokens(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[’']/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !STOP_WORDS.has(w));
  const out = new Set<string>();
  for (const w of words) {
    const s = stem(w);
    out.add(SAME_AS[s] ?? SAME_AS[w] ?? s);
  }
  return [...out];
}

/** One letter wrong, missing, extra or two swapped. Enough for "statment" or "invocie". */
function nearlySame(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const restA = a.slice(i);
  const restB = b.slice(i);
  if (restA.length === restB.length) {
    return restA.slice(1) === restB.slice(1) || (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2));
  }
  return restA.length > restB.length ? restA.slice(1) === restB : restB.slice(1) === restA;
}

interface Indexed {
  article: HelpArticle;
  /** Token → its weight in this article (the heading counts most, then the other ways of asking). */
  weights: Map<string, number>;
  phrases: string[];
}

function index(article: HelpArticle): Indexed {
  const weights = new Map<string, number>();
  const add = (text: string, weight: number) => {
    for (const t of helpTokens(text)) weights.set(t, Math.max(weights.get(t) ?? 0, weight));
  };
  add([article.answer, ...(article.steps ?? [])].join(' '), 1);
  article.keywords.forEach((k) => add(k, 2));
  article.questions.forEach((q) => add(q, 3));
  // The heading is the question the answer was written for, so it wins a tie.
  add(article.title, 3.5);
  const phrases = [article.title, ...article.questions].map((q) => helpTokens(q).join(' '));
  return { article, weights, phrases };
}

const INDEX = HELP_ARTICLES.map(index);

export interface HelpMatch {
  article: HelpArticle;
  score: number;
}

/** Answers this person may see: no permission needed, or one they have. */
function allowed(article: HelpArticle, permissions: readonly Permission[]): boolean {
  return !article.permission || permissions.includes(article.permission);
}

/** Below this an answer is a guess, so it isn't offered. */
const MIN_SCORE = 2;

/**
 * The answers that best fit a question, best first, limited to what the person may see.
 * Plain word matching (no AI service): the heading and the usual ways of asking weigh most,
 * then the article's keywords, then the words in the answer.
 */
export function searchHelp(query: string, permissions: readonly Permission[], limit = 4): HelpMatch[] {
  const asked = helpTokens(query);
  if (!asked.length) return [];
  const askedPhrase = asked.join(' ');
  const matches: HelpMatch[] = [];
  for (const { article, weights, phrases } of INDEX) {
    if (!allowed(article, permissions)) continue;
    let score = 0;
    let found = 0;
    for (const word of asked) {
      let best = weights.get(word) ?? 0;
      if (!best) {
        for (const [token, weight] of weights) {
          if (word.length >= 3 && token.startsWith(word)) best = Math.max(best, weight * 0.7);
          else if (word.length >= 5 && nearlySame(word, token)) best = Math.max(best, weight * 0.6);
        }
      }
      if (best) found++;
      score += best;
    }
    // A question that covers more of what was asked beats one that matches a single word hard.
    score *= 0.4 + (0.6 * found) / asked.length;
    if (asked.length > 1 && phrases.some((p) => p.includes(askedPhrase))) score += 4;
    if (score >= MIN_SCORE) matches.push({ article, score });
  }
  return matches.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Starter questions for the screen the person is on, limited to what they may see. */
export function helpSuggestions(pathname: string, permissions: readonly Permission[], limit = 4): HelpArticle[] {
  const byId = new Map(HELP_ARTICLES.map((a) => [a.id, a]));
  const pick = (ids: string[]) =>
    ids.map((id) => byId.get(id)).filter((a): a is HelpArticle => !!a && allowed(a, permissions));
  const page = HELP_SUGGESTIONS.find((s) => s.prefix && (pathname === s.prefix || pathname.startsWith(`${s.prefix}/`)));
  const general = HELP_SUGGESTIONS.find((s) => !s.prefix)?.ids ?? [];
  const list = [...pick(page?.ids ?? []), ...pick(general)];
  return [...new Map(list.map((a) => [a.id, a])).values()].slice(0, limit);
}

export interface HelpAnswer {
  /** The best answer this person may use, or null. */
  article: HelpArticle | null;
  /** Up to three more answers worth offering. */
  others: HelpArticle[];
  /**
   * Set when the question is about something this person's role can't do (a technician
   * asking how to record a payment), so the panel says so instead of offering a near miss.
   */
  notForYou: HelpArticle | null;
}

/** What the help panel shows for a typed question. */
export function answerHelp(query: string, permissions: readonly Permission[]): HelpAnswer {
  const mine = searchHelp(query, permissions).map((m) => m.article);
  const anyone = searchHelp(query, PERMISSIONS, 1)[0]?.article ?? null;
  if (anyone && !allowed(anyone, permissions)) return { article: null, others: mine.slice(0, 3), notForYou: anyone };
  const [best, ...rest] = mine;
  return { article: best ?? null, others: rest.slice(0, 3), notForYou: null };
}
