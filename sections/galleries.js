import { el } from '../js/dom.js';
import {
  uiuxShowcase,
  figmaLinks,
  graphicFigmaLinks,
  graphicDesignShowcase,
  photographyShowcase,
  itSupportShowcase,
  showcaseDescriptions,
} from '../data/showcases.js';
import { createSection } from '../components/section.js';
import { createTabs } from '../components/tabs.js';
import { icon } from '../components/icons.js';
import { openLightbox } from '../components/lightbox.js';
import { siteUrl, thumbOf } from '../js/config.js';

const PREVIEW_COUNT = 6; // small pictures on the page, the +N tile opens the rest

// one kind of work: a short description and a row of small pictures
// a click on a small picture opens it big in the picture viewer, and the arrows there go through all of them
// Figma files (if any) are links under the pictures
function createGallery(items, label, description, figma = []) {
  const pictures = items.map(({ title, src, video }) => ({ src, thumb: thumbOf(src), caption: title, video }));
  const videoCount = pictures.filter(({ video }) => video).length;
  const parts = [`${pictures.length - videoCount} pictures`];
  if (videoCount) parts.push(`${videoCount} ${videoCount === 1 ? 'video' : 'videos'}`);
  if (figma.length) parts.push(`${figma.length} Figma ${figma.length === 1 ? 'file' : 'files'}`);
  const summary = parts.join(' · ');

  // everything the viewer can show, in the same order as the small pictures
  const viewerItems = pictures.map(({ src, caption, video }) => ({
    src: siteUrl(src),
    alt: `${label} – ${caption}`,
    caption,
    ...(video && { video: siteUrl(video), poster: siteUrl(src) }),
  }));
  const open = (start, trigger) => openLightbox(viewerItems, start, trigger);

  // one left-over picture is shown too, a "+1" tile would take the same room
  const shown = pictures.length - PREVIEW_COUNT <= 1 ? pictures.length : PREVIEW_COUNT;
  const previews = pictures.slice(0, shown).map(({ thumb, caption }, index) =>
    el(
      'button',
      {
        class: 'gallery-preview__item',
        type: 'button',
        'aria-label': `Open picture: ${caption}`,
        title: caption,
        on: { click: (event) => open(index, event.currentTarget) },
      },
      el('img', { src: siteUrl(thumb), alt: '', loading: 'lazy', decoding: 'async' }),
    ),
  );

  // "+7 more" opens the viewer at the first picture not shown
  const hidden = pictures.length - shown;
  if (hidden > 0) {
    previews.push(
      el(
        'button',
        {
          class: 'gallery-preview__item gallery-preview__more',
          type: 'button',
          'aria-label': `Open the other ${hidden} pictures`,
          on: { click: (event) => open(shown, event.currentTarget) },
        },
        `+${hidden} more`,
      ),
    );
  }

  return el(
    'div',
    { class: 'gallery-preview' },
    el('p', { class: 'gallery-preview__count', text: summary }),
    el('p', { class: 'gallery-preview__text', text: description }),
    el('div', { class: 'gallery-preview__row' }, previews),
    createFigmaButtons(figma),
  );
}

// row of chips that open the Figma files in a new tab
function createFigmaButtons(links) {
  if (!links.length) return null; // no links yet: no empty row
  return el(
    'div',
    { class: 'figma-links' },
    el('span', { class: 'figma-links__label', text: 'Figma files' }),
    el(
      'ul',
      { class: 'figma-links__list' },
      links.map(({ label, url }) =>
        el(
          'li',
          {},
          el(
            'a',
            { class: 'figma-chip', href: url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${label} (opens in Figma, new tab)` },
            icon('layout', 16),
            el('span', { text: label }),
            icon('external', 15),
          ),
        ),
      ),
    ),
  );
}

// the Work Gallery section, a tab for each kind of work
// tab ids are link targets (#photography etc)
export function createWorkGallery() {
  return createSection(
    {
      id: 'work-gallery',
      nav: 'projects',
      title: 'Work Gallery',
      iconName: 'image',
      narrow: true,
    },
    createTabs({
      label: 'Work categories',
      tabs: [
        {
          id: 'ui-ux-showcase',
          label: 'UI/UX Design',
          icon: 'layout',
          content: createGallery(uiuxShowcase, 'UI/UX Design', showcaseDescriptions.uiux, figmaLinks),
        },
        {
          id: 'graphic-design',
          label: 'Graphic Design',
          icon: 'palette',
          content: createGallery(graphicDesignShowcase, 'Graphic Design', showcaseDescriptions.graphic, graphicFigmaLinks),
        },
        {
          id: 'photography',
          label: 'Photography',
          icon: 'camera',
          content: createGallery(photographyShowcase, 'Photography', showcaseDescriptions.photography),
        },
        {
          id: 'it-support-showcase',
          label: 'IT Support',
          icon: 'headset',
          content: createGallery(itSupportShowcase, 'IT Support', showcaseDescriptions.itSupport),
        },
      ],
    }),
  );
}
