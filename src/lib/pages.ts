import * as notes from '../copy/notes.md';
import * as research from '../copy/research.md';
import * as about from '../copy/about.md';
import * as contact from '../copy/contact.md';
import * as privacy from '../copy/privacy.md';
import { description } from './catalog';

export const sections = {
  notes: {
    title: 'Notes from the Frontier',
    summary: 'Essays and field notes on how AI systems learn, reason, and change.',
    copy: notes,
  },
  research: {
    title: 'Research',
    summary: 'Our experiments and findings, with the code, models, and datasets behind them.',
    copy: research,
  },
};

export const info = {
  about: {
    title: 'About Panta Rhei Labs',
    summary: 'Why Panta Rhei Labs studies how AI systems learn from experience and how to follow our work.',
    copy: about,
  },
  contact: {
    title: 'Contact',
    summary: 'How to ask Panta Rhei Labs a research question or suggest a correction to the site.',
    copy: contact,
  },
  privacy: {
    title: 'Privacy',
    summary: 'How this site stores theme preferences and what GitHub records when you visit or post an issue.',
    copy: privacy,
  },
};

export const pages = {
  '': { title: 'Panta Rhei Labs', summary: description },
  ...sections,
  ...info,
};

export function pagePath(slug: string) {
  return slug ? '/' + slug + '/' : '/';
}
