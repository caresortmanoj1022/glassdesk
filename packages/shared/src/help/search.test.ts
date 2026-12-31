import { describe, expect, it } from 'vitest';
import { PERMISSIONS, ROLE_PERMISSIONS } from '../permissions';
import { HELP_ARTICLES, HELP_SUGGESTIONS } from './articles';
import { answerHelp, helpSuggestions, helpTokens, searchHelp } from './search';

const owner = [...ROLE_PERMISSIONS.OWNER];
const manager = [...ROLE_PERMISSIONS.MANAGER];
const tech = [...ROLE_PERMISSIONS.TECHNICIAN];

const top = (q: string, perms = owner) => searchHelp(q, perms)[0]?.article.id;

describe('help articles', () => {
  it('have unique ids, and every suggestion and permission exists', () => {
    const ids = HELP_ARTICLES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of HELP_SUGGESTIONS) for (const id of s.ids) expect(ids).toContain(id);
    for (const a of HELP_ARTICLES) if (a.permission) expect(PERMISSIONS).toContain(a.permission);
  });

  it('link only to screens inside the app', () => {
    for (const a of HELP_ARTICLES) if (a.link) expect(a.link.href).toMatch(/^\/[a-z]/);
  });

  it('never name the product', () => {
    for (const a of HELP_ARTICLES) expect(JSON.stringify(a)).not.toMatch(/glassdesk/i);
  });
});

describe('helpTokens', () => {
  it('drops filler words and brings word forms together', () => {
    expect(helpTokens('How do I void an invoice?')).toEqual(['void', 'invoic']);
    expect(helpTokens('voided invoices')).toEqual(['void', 'invoic']);
    expect(helpTokens('bill the client')).toEqual(['invoic', 'customer']);
    expect(helpTokens('booking an appointment')).toEqual(['book']);
  });
});

describe('searchHelp', () => {
  it.each([
    ['how do I void an invoice', 'void-invoice'],
    ['change my password', 'change-password'],
    ['customer paid three invoices with one cheque', 'payment-many-invoices'],
    ['move job to Leduc', 'move-job'],
    ['book an appointment', 'book-job'],
    ['restore a deleted customer', 'restore-deleted'],
    ['set PIN for technician', 'set-pin'],
    ['export payments to excel', 'downloads'],
    ['stocktake', 'stock-count'],
    ['who owes us money', 'overdue'],
    ['add new staff member', 'add-staff'],
    ['make a quote', 'create-job'],
    ['iPad is locked', 'ipad-unlock'],
    ['import from urable', 'import-urable'],
  ])('"%s" finds %s', (q, id) => {
    expect(top(q)).toBe(id);
  });

  it('copes with a typo', () => {
    expect(top('monthly statment')).toBe('statements');
    expect(top('void invocie')).toBe('void-invoice');
  });

  it('finds an answer from the first letters while typing', () => {
    expect(top('quickb')).toBe('quickbooks');
  });

  it('only offers answers the person may use', () => {
    const forTech = searchHelp('record a payment', tech).map((m) => m.article.id);
    expect(forTech).not.toContain('record-payment');
    expect(top('record a payment', manager)).toBe('record-payment');
    expect(searchHelp('move job to another shop', manager).map((m) => m.article.id)).not.toContain('move-job');
  });

  it('returns nothing for empty or meaningless questions', () => {
    expect(searchHelp('', owner)).toEqual([]);
    expect(searchHelp('how do I', owner)).toEqual([]);
    expect(searchHelp('zebra crossing', owner)).toEqual([]);
  });

  it('returns at most the number asked for, best first', () => {
    const found = searchHelp('invoice', owner, 3);
    expect(found.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < found.length; i++) expect(found[i - 1]!.score).toBeGreaterThanOrEqual(found[i]!.score);
  });
});

describe('answerHelp', () => {
  it('gives the best answer and a few related ones', () => {
    const a = answerHelp('how do I void an invoice', owner);
    expect(a.article?.id).toBe('void-invoice');
    expect(a.notForYou).toBeNull();
    expect(a.others.length).toBeLessThanOrEqual(3);
  });

  it('says when the question is about something the person’s role can’t do', () => {
    const a = answerHelp('record a payment', tech);
    expect(a.article).toBeNull();
    expect(a.notForYou?.id).toBe('record-payment');
  });

  it('finds nothing for a question the guide doesn’t cover', () => {
    expect(answerHelp('zebra crossing', tech)).toEqual({ article: null, others: [], notForYou: null });
  });
});

describe('helpSuggestions', () => {
  it('starts with questions about the screen the person is on', () => {
    expect(helpSuggestions('/invoices/abc', owner)[0]?.id).toBe('record-payment');
    expect(helpSuggestions('/calendar', tech)[0]?.id).toBe('book-job');
  });

  it('falls back to general questions and leaves out what the person can’t use', () => {
    const ids = helpSuggestions('/dashboard', tech, 10).map((a) => a.id);
    expect(ids).toContain('create-job');
    expect(ids).not.toContain('record-payment');
  });
});
