import { el } from '../js/dom.js';
import { icon } from './icons.js';

const OPEN_CLASS = 'is-open';
const GALLERY_SELECTOR = '.slider, .portrait';
const LINK_SELECTOR = 'a.media__link';
const CLOSE_DELAY_MS = 160; // same time as the fade in lightbox.css
const SWIPE_DISTANCE = 50; // px a finger must move to go to the next picture

let viewer = null;

// open the viewer from code (the Work Gallery does this)
// items: [{ src, alt, caption, video, poster }]. a video item plays in the viewer, poster is its cover picture
// opener gets the focus back when the viewer closes
export function openLightbox(items, start = 0, opener = null) {
  viewer?.open(items, start, opener);
}

// a picture on the page that links to its full size
function itemFromLink(link) {
  return {
    src: link.getAttribute('href'),
    alt: link.querySelector('img')?.alt ?? '',
    caption: link.closest('figure')?.querySelector('figcaption')?.textContent ?? '',
  };
}

// full-screen picture viewer: X button, Esc and a click outside close it, arrows, keys and swipe go through the pictures
export function initLightbox() {
  if (viewer) return;

  let items = [];
  let index = 0;
  let opener = null;
  let closeTimer = 0;
  let swipeStart = null;
  let swiped = false;

  const image = el('img', { class: 'lightbox__img', alt: '' });
  const video = el('video', { class: 'lightbox__video', controls: true, loop: true, playsinline: true, preload: 'metadata', hidden: true });
  video.muted = true; // the short videos have no sound
  const caption = el('figcaption', { class: 'lightbox__caption' });
  const counter = el('span', { class: 'lightbox__counter', 'aria-live': 'polite' });
  const closeButton = el('button', { class: 'lightbox__btn lightbox__close', type: 'button', 'aria-label': 'Close', title: 'Close (Esc)' }, icon('close', 24));
  const prevButton = el('button', { class: 'lightbox__btn lightbox__prev', type: 'button', 'aria-label': 'Previous picture' }, icon('back', 24));
  const nextButton = el('button', { class: 'lightbox__btn lightbox__next', type: 'button', 'aria-label': 'Next picture' }, icon('back', 24)); // same arrow as Previous, turned around in CSS
  const figure = el('figure', { class: 'lightbox__figure' }, image, video, caption);
  const backdrop = el('div', { class: 'lightbox__backdrop' });
  const overlay = el(
    'div',
    { class: 'lightbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Picture viewer', hidden: true },
    backdrop,
    figure,
    counter,
    closeButton,
    prevButton,
    nextButton,
  );
  document.body.append(overlay);

  // the picture is shown once it has loaded. a tall one (like a portrait photo) is marked, so its box is not made wider than the photo
  const markReady = () => {
    image.classList.toggle('is-tall', image.naturalHeight > image.naturalWidth);
    image.classList.add('is-ready');
  };

  const show = (next) => {
    index = (next + items.length) % items.length;
    const item = items[index];
    video.pause();
    if (item.video) {
      image.hidden = true;
      video.hidden = false;
      video.poster = item.poster ?? '';
      video.src = item.video;
      video.setAttribute('aria-label', item.alt);
    } else {
      video.hidden = true;
      video.removeAttribute('src');
      video.load();
      image.hidden = false;
      image.classList.remove('is-ready', 'is-tall');
      image.src = item.src;
      image.alt = item.alt;
      // a picture that is already loaded does not fire "load" again
      if (image.complete && image.naturalWidth) markReady();
    }
    caption.textContent = item.caption;
    counter.textContent = `${index + 1} / ${items.length}`;
    const single = items.length < 2;
    counter.hidden = single;
    prevButton.hidden = single;
    nextButton.hidden = single;
  };

  const open = (list, start, trigger) => {
    if (!list.length) return;
    window.clearTimeout(closeTimer);
    items = list;
    opener = trigger;
    overlay.hidden = false;
    document.body.classList.add('has-lightbox');
    show(start);
    window.requestAnimationFrame(() => overlay.classList.add(OPEN_CLASS));
    closeButton.focus({ preventScroll: true });
  };

  const close = () => {
    if (overlay.hidden) return;
    video.pause();
    overlay.classList.remove(OPEN_CLASS);
    document.body.classList.remove('has-lightbox');
    closeTimer = window.setTimeout(() => {
      if (!overlay.classList.contains(OPEN_CLASS)) overlay.hidden = true;
    }, CLOSE_DELAY_MS);
    // the focus goes back without moving the page, so the visitor stays where they were
    opener?.focus({ preventScroll: true });
  };

  // keep Tab inside the viewer while it is open
  const keepFocusInside = (event) => {
    const focusable = [closeButton, prevButton, nextButton, video].filter((node) => !node.hidden);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!overlay.contains(document.activeElement) || (event.shiftKey && document.activeElement === first)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  image.addEventListener('load', markReady);
  image.addEventListener('error', () => image.classList.add('is-ready'));
  backdrop.addEventListener('click', () => {
    if (swiped) swiped = false;
    else close();
  });
  closeButton.addEventListener('click', close);
  prevButton.addEventListener('click', () => show(index - 1));
  nextButton.addEventListener('click', () => show(index + 1));

  // swipe on touch screens, anywhere on the dark area (the buttons and the video time bar do not count)
  overlay.addEventListener('pointerdown', (event) => {
    swiped = false;
    swipeStart = event.target.closest('video, button') ? null : event.clientX;
  });
  overlay.addEventListener('pointerup', (event) => {
    if (swipeStart === null) return;
    const distance = event.clientX - swipeStart;
    swipeStart = null;
    if (items.length < 2 || Math.abs(distance) < SWIPE_DISTANCE) return;
    swiped = true; // the click that may follow a mouse drag should not close the viewer
    show(index + (distance < 0 ? 1 : -1));
  });
  overlay.addEventListener('pointercancel', () => {
    swipeStart = null;
  });

  document.addEventListener('keydown', (event) => {
    if (overlay.hidden) return;
    // preventDefault tells others (like the project popup) this key is already used
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      keepFocusInside(event);
    } else if (items.length > 1 && event.target !== video) {
      if (event.key === 'ArrowLeft') show(index - 1);
      else if (event.key === 'ArrowRight') show(index + 1);
    }
  });

  // any picture that links to its full size opens here
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented) return; // edit mode replaces the picture instead
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return; // the browser opens it in a new tab
    const link = event.target.closest?.(LINK_SELECTOR);
    if (!link) return;
    event.preventDefault();
    const gallery = link.closest(GALLERY_SELECTOR);
    const links = gallery ? [...gallery.querySelectorAll(LINK_SELECTOR)] : [link];
    open(links.map(itemFromLink), Math.max(0, links.indexOf(link)), link);
  });

  viewer = { open };
}
