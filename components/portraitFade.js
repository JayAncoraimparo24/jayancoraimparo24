// the photos of the portrait take turns with a quick, soft fade (the CSS is .portrait__item in hero.css)
// it is gentle on purpose: two rounds and then it rests on the first photo. it holds while the visitor points at
// or focuses the portrait, while the picture viewer or a popup is open, while the tab is hidden, and it never
// runs with reduced motion
const START_DELAY_MS = 2500; // the first photo stays this long, counted from when the loading screen is gone
const HOLD_MS = 4500; // how long each photo stays
const RESUME_MS = 2000; // after a hold ends (the pointer leaves, the tab is back) the next change comes this soon
const ROUNDS = 2; // full rounds through all the photos, then it stops
const LOADING_CHECK_MS = 200;

export function startPortraitFade(stack) {
  const items = [...stack.querySelectorAll('.portrait__item')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (items.length < 2 || reduceMotion.matches) return;

  const totalChanges = items.length * ROUNDS; // ends on the first photo
  let current = 0;
  let changes = 0;
  let pointed = false;
  let timer = 0;

  const show = (index) => {
    current = index;
    items.forEach((item, position) => item.classList.toggle('is-current', position === index));
  };

  const held = () =>
    pointed ||
    document.hidden ||
    reduceMotion.matches ||
    document.body.classList.contains('has-lightbox') ||
    document.body.classList.contains('has-dialog');

  const schedule = (delay) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(turn, delay);
  };

  function turn() {
    // while something holds it, nothing changes and the turn is not counted. it looks again at the next turn
    if (!held()) {
      show((current + 1) % items.length);
      changes += 1;
    }
    if (changes < totalChanges) schedule(HOLD_MS);
  }

  // when a hold ends the next change comes soon, it does not wait for the old time
  const resume = () => {
    if (changes < totalChanges && !held()) schedule(RESUME_MS);
  };

  stack.addEventListener('pointerenter', () => {
    pointed = true;
  });
  stack.addEventListener('pointerleave', () => {
    pointed = false;
    resume();
  });
  stack.addEventListener('focusin', () => {
    pointed = true;
  });
  stack.addEventListener('focusout', () => {
    pointed = false;
    resume();
  });
  document.addEventListener('visibilitychange', resume);

  // wait for the loading screen (html.is-loading), so the first photo is really seen before anything moves
  const begin = () => {
    if (document.documentElement.classList.contains('is-loading')) window.setTimeout(begin, LOADING_CHECK_MS);
    else schedule(START_DELAY_MS);
  };
  begin();
}
