import { el } from '../js/dom.js';
import { profile } from '../data/profile.js';
import { createSection } from '../components/section.js';
import { createContactForm } from '../components/contactForm.js';
import { icon } from '../components/icons.js';
import { openResume } from '../components/resumeDialog.js';
import { siteUrl } from '../js/config.js';

// one way to reach me: icon, clear label, and the value. the whole row is the link
// nothing here opens by itself, a link or the email app only opens when the visitor clicks it
// onOpen: a plain click runs that (the resume popup), the link is still there for a new tab
function contactRow({ iconName, label, value, href, external = false, onOpen }) {
  const link = el('a', { href, text: value, ...(external && { target: '_blank', rel: 'noopener noreferrer' }) });
  if (onOpen) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      onOpen(event.currentTarget);
    });
  }

  return el(
    'li',
    { class: 'contact__row' },
    el('span', { class: 'contact__icon' }, icon(iconName, 20)),
    el('div', {}, el('p', { class: 'contact__label', text: label }), link),
  );
}

function createContactList() {
  const { github } = profile;
  return el('ul', { class: 'contact__list' }, [
    // the resume first, it is what an employer looks for first. only when a resume file is set.
    // a click shows it in a popup, with a download button
    profile.resume?.url
      ? contactRow({ iconName: 'file', label: 'Resume', value: 'View or download', href: siteUrl(profile.resume.url), onOpen: openResume })
      : null,
    contactRow({ iconName: 'mail', label: 'Email', value: profile.email, href: `mailto:${profile.email}` }),
    contactRow({ iconName: 'phone', label: 'Phone', value: profile.phone, href: `tel:${profile.phoneHref}` }),
    contactRow({ iconName: 'linkedin', label: 'LinkedIn', value: profile.linkedin.label, href: profile.linkedin.url, external: true }),
    // only when a real GitHub address is set in data/profile.js
    github.url
      ? contactRow({ iconName: 'github', label: 'GitHub', value: github.label ?? github.url, href: github.url, external: true })
      : null,
  ]);
}

// the only place for contact details and buttons, near the bottom of the page
export function createContact() {
  return createSection(
    {
      id: 'contact',
      title: "Let's Connect",
      iconName: 'mail',
      intro: 'Choose how you would like to reach me, or send a message with the form.',
      tone: 'dark',
      narrow: true,
    },
    el(
      'div',
      { class: 'contact' },
      el('div', { class: 'contact__group' }, el('h3', { class: 'contact__heading', text: 'Contact details' }), createContactList()),
      el('div', { class: 'contact__group' }, el('h3', { class: 'contact__heading', text: 'Send a message' }), createContactForm()),
    ),
  );
}
