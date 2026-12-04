import { el } from '../js/dom.js';
import { icon } from './icons.js';

// button to the project's live app, only for projects that have a demoUrl
export function demoLink(project) {
  if (!project.demoUrl) return null;
  return el(
    'a',
    { class: 'btn btn--primary btn--small btn--demo', href: project.demoUrl, target: '_blank', rel: 'noopener noreferrer' },
    'Try it live',
    icon('external', 16),
  );
}
