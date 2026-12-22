import * as about from '../copy/about.md';
import * as contact from '../copy/contact.md';
import * as privacy from '../copy/privacy.md';
import { description } from './catalog';

export const sections = {
  notes: {
    title: 'Notes from the Frontier',
    summary: 'Essays and field notes on the ideas and open questions behind the lab’s work.',
  },
  research: {
    title: 'Research',
    summary: 'Experiments and findings from Panta Rhei Labs, with the code and data behind them.',
  },
};

export const info = {
  about: {
    title: 'About Panta Rhei Labs',
    summary: 'What Panta Rhei means, why the lab shares its work, and where to find field notes and experiments.',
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
