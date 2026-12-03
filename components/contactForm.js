import { el } from '../js/dom.js';
import { profile } from '../data/profile.js';
import { button } from './button.js';

// mailto: links have a length limit, long messages are better copied
const MAILTO_SAFE_LENGTH = 1500;

// sending from the page (data/profile.js, contactForm). when the keys are empty the form works the old way:
// it only prepares the message for Gmail or the email app and nothing is sent to a server
const { recaptchaSiteKey = '', endpoint = '' } = profile.contactForm ?? {};
const directSend = Boolean(recaptchaSiteKey && endpoint);
const SEND_TIMEOUT_MS = 15000;
const SENT_TEXT = 'Message sent successfully! I will reply to your email soon.';

function field({ id, label, type = 'text', multiline = false }) {
  const input = multiline
    ? el('textarea', { id, name: id, rows: '5', required: true })
    : el('input', { id, name: id, type, required: true, ...(type === 'email' && { autocomplete: 'email' }) });
  return el('div', { class: 'field' }, el('label', { for: id, text: label }), input);
}

// a field that people never see (it sits off the screen). a bot that fills every field fills this one too
function trapField() {
  return el(
    'div',
    { class: 'field field--trap', 'aria-hidden': 'true' },
    el('label', { for: 'website', text: 'Leave this empty' }),
    el('input', { id: 'website', name: 'website', type: 'text', tabindex: '-1', autocomplete: 'off' }),
  );
}

// Google asks for this text when the reCAPTCHA badge is hidden (contact.css hides it)
function legalNotice() {
  const link = (href, text) => el('a', { href, target: '_blank', rel: 'noopener noreferrer', text });
  return el(
    'p',
    { class: 'form__legal' },
    'This site is protected by reCAPTCHA and the Google ',
    link('https://policies.google.com/privacy', 'Privacy Policy'),
    ' and ',
    link('https://policies.google.com/terms', 'Terms of Service'),
    ' apply.',
  );
}

// subject and text, used by every way of sending
function composeMessage({ name, email, message }) {
  return {
    subject: `Portfolio inquiry from ${name}`,
    body: `${message}\n\nFrom: ${name} <${email}>`,
  };
}

// mailto link (opens the email app if they have one)
export function buildMailto(data) {
  const { subject, body } = composeMessage(data);
  return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// gmail compose link (works in the browser)
export function buildGmail(data) {
  const { subject, body } = composeMessage(data);
  const query = new URLSearchParams({ view: 'cm', fs: '1', to: profile.email, su: subject, body });
  return `https://mail.google.com/mail/?${query.toString()}`;
}

// copy to clipboard, old method as a fallback
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = el('textarea', { 'aria-hidden': 'true', style: 'position:fixed;opacity:0;pointer-events:none' });
    area.value = text;
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

// Google reCAPTCHA v3. the script loads only when someone starts to use the form, so other visitors never download it
let recaptchaLoading = null;
function loadRecaptcha() {
  if (window.grecaptcha?.execute) return Promise.resolve(window.grecaptcha);
  if (!recaptchaLoading) {
    recaptchaLoading = new Promise((resolve, reject) => {
      const script = el('script', { src: `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(recaptchaSiteKey)}` });
      script.async = true;
      script.addEventListener('load', () => window.grecaptcha.ready(() => resolve(window.grecaptcha)));
      script.addEventListener('error', () => {
        recaptchaLoading = null;
        reject(new Error('reCAPTCHA did not load'));
      });
      document.head.append(script);
    });
  }
  return recaptchaLoading;
}

// a token from Google that says how much the visitor looks like a person. the backend checks it with the secret key
// a request that never answers must not leave the button switched off for ever
const withTimeout = (promise, ms) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timed out')), ms))]);

function getRecaptchaToken() {
  return withTimeout(
    loadRecaptcha().then((grecaptcha) => grecaptcha.execute(recaptchaSiteKey, { action: 'contact' })),
    SEND_TIMEOUT_MS,
  );
}

// text/plain keeps this a simple request, so the browser sends it without a preflight (Google Apps Script does not answer one)
async function postMessage(payload) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout?.(SEND_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`The server answered ${response.status}`);
  const answer = await response.json();
  if (!answer.ok) throw new Error(answer.error || 'The message was not accepted');
}

export function createContactForm() {
  const status = el('p', { class: 'form__status', role: 'status', 'aria-live': 'polite' });
  const result = el('div', { class: 'form__result', hidden: true });
  const sendButton = button({ label: 'Send message', type: 'submit', iconName: 'send' });
  const form = el(
    'form',
    { class: 'form', novalidate: true },
    field({ id: 'name', label: 'Your name' }),
    field({ id: 'email', label: 'Your email', type: 'email' }),
    field({ id: 'message', label: 'Message', multiline: true }),
    directSend && trapField(),
    sendButton,
    status,
    result,
    directSend && legalNotice(),
  );

  // any change makes the options out of date, so hide them
  form.addEventListener('input', () => {
    result.hidden = true;
    result.replaceChildren();
    status.textContent = '';
  });

  // start loading reCAPTCHA when someone begins to write
  if (directSend) form.addEventListener('focusin', () => loadRecaptcha().catch(() => {}), { once: true });

  // the ways to send it yourself. also what the form shows when it could not send the message from the page
  function showOptions(data, couldNotSend = false) {
    const { subject, body } = composeMessage(data);
    const mailto = buildMailto(data);
    const tooLong = mailto.length > MAILTO_SAFE_LENGTH;

    status.textContent =
      (couldNotSend ? 'Sorry, the message could not be sent from this page. ' : '') +
      (tooLong
        ? 'Your message is ready. It is long, so copying it and pasting it into an email is the safest way.'
        : 'Your message is ready. Choose how to send it:');

    const copyStatus = el('span', { class: 'form__copied', role: 'status', 'aria-live': 'polite' });
    result.replaceChildren(
      el(
        'div',
        { class: 'form__actions' },
        button({ label: 'Open Gmail', href: buildGmail(data), variant: 'primary', iconName: 'mail', external: true }),
        button({ label: 'Email app', href: mailto, variant: 'secondary', iconName: 'send' }),
        button({
          label: 'Copy message',
          variant: 'secondary',
          iconName: 'file',
          onClick: async () => {
            const ok = await copyText(`To: ${profile.email}\nSubject: ${subject}\n\n${body}`);
            copyStatus.textContent = ok ? 'Copied. Paste it into an email.' : 'Could not copy. Please select the text and copy it.';
          },
        }),
      ),
      copyStatus,
      el('p', { class: 'form__hint' }, `Or write directly to ${profile.email}.`),
    );
    result.hidden = false;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form));
    const trap = data.website; // only a bot fills the hidden field
    delete data.website;
    data.name = data.name.trim();
    data.email = data.email.trim();
    data.message = data.message.trim();
    if (!data.name || !data.message) {
      status.textContent = 'Please fill in your name and a message.';
      return;
    }

    if (!directSend) {
      showOptions(data);
      return;
    }

    // the hidden field was filled, so most likely a bot: send nothing. never say it was sent, because a browser's
    // auto-fill could fill it for a real person too, who then still has the ways below
    if (trap) {
      showOptions(data, true);
      return;
    }

    sendButton.disabled = true;
    result.hidden = true;
    status.textContent = 'Sending your message...';
    try {
      await postMessage({ ...data, token: await getRecaptchaToken(), page: location.href });
      form.reset();
      status.textContent = SENT_TEXT;
    } catch (error) {
      // only for the browser console: why it was not sent (captcha, busy, invalid, server, or a network problem)
      console.warn(`Contact form: not sent (${error.message})`);
      showOptions(data, true);
    } finally {
      sendButton.disabled = false;
    }
  });

  return form;
}
