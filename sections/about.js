import { el } from '../js/dom.js';
import { profile } from '../data/profile.js';
import { createSection } from '../components/section.js';

export function createAbout() {
  const { quote, verse } = profile;

  return createSection(
    { id: 'about', title: 'About Me', iconName: 'user', narrow: true },
    el('p', { class: 'about__summary', text: profile.summary }),
    quote
      ? el(
          'blockquote',
          { class: 'about__quote' },
          el('p', { text: quote.text }),
          el('footer', { text: `— ${quote.author}` }),
        )
      : null,
    // my verse, it closes the section
    verse ? el('p', { class: 'about__verse' }, el('q', { text: verse.text }), el('cite', { text: verse.reference })) : null,
  );
}
