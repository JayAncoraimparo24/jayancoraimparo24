import { el } from '../js/dom.js';
import { profile } from '../data/profile.js';
import { icon } from '../components/icons.js';
import { startPortraitFade } from '../components/portraitFade.js';
import { siteUrl } from '../js/config.js';

// only the two main actions. email, LinkedIn, GitHub and the resume are in Let's Connect
function createLinks() {
  const links = [
    { label: 'View Projects', href: '#projects', iconName: 'folder', variant: 'primary' },
    { label: 'Contact Me', href: '#contact', iconName: 'mail', variant: 'secondary' },
  ];
  return el(
    'div',
    { class: 'hero__links' },
    links.map(({ label, href, iconName, variant }) => el('a', { class: `btn btn--${variant}`, href }, icon(iconName, 16), label)),
  );
}

// portrait: the photos sit on top of each other and slowly fade into one another (portraitFade.js)
// a click opens the photo that is showing in the picture viewer, and its arrows go to the other one
function createPortrait() {
  if (!profile.photo) {
    return el('div', { class: 'hero__photo' }, el('span', { class: 'hero__initials', text: profile.initials }));
  }

  const pictures = [
    { src: profile.photo, alt: `Portrait of ${profile.name} in a graduation toga`, caption: 'Portrait' },
    profile.photoBack ? { src: profile.photoBack.src, alt: profile.photoBack.alt, caption: profile.photoBack.caption } : null,
  ].filter(Boolean);

  // each photo is a link to its full size, the viewer takes over the click. the figcaption is the viewer's caption
  const items = pictures.map(({ src, alt, caption }, index) =>
    el(
      'figure',
      { class: index === 0 ? 'portrait__item is-current' : 'portrait__item' },
      el(
        'a',
        { class: 'media__link portrait__link', href: siteUrl(src), target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Open larger: ${caption}` },
        el('div', { class: 'hero__photo' }, el('img', { class: 'hero__img', src: siteUrl(src), alt, decoding: 'async' })),
      ),
      el('figcaption', { hidden: true, text: caption }),
    ),
  );

  const stack = el('div', { class: 'portrait__stack' }, items);
  startPortraitFade(stack);
  return el('div', { class: 'portrait' }, stack);
}

// the role and the place side by side, each only when it is set in data/profile.js. nothing at all when neither is set
// (my verse is in About Me)
function createMeta() {
  const parts = [
    profile.roles?.length ? el('p', { class: 'hero__roles', text: profile.roles.join(' | ') }) : null,
    profile.location ? el('p', { class: 'hero__location' }, icon('pin', 16), el('span', { text: profile.location })) : null,
  ].filter(Boolean);
  return parts.length ? el('div', { class: 'hero__meta' }, parts) : null;
}

export function createHero() {
  return el(
    'section',
    { class: 'hero', id: 'home', 'data-nav': 'home', 'aria-labelledby': 'hero-title' },
    el(
      'div',
      { class: 'container container--narrow hero__inner' },
      createPortrait(),
      el(
        'div',
        { class: 'hero__content' },
        profile.status ? el('p', { class: 'hero__status', text: profile.status }) : null,
        el('h1', { class: 'hero__title', id: 'hero-title', text: profile.name }),
        createMeta(),
        createLinks(),
      ),
    ),
  );
}
