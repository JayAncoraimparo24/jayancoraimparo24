export const profile = {
  name: 'Vheejay Delacruz Sugay',
  initials: 'VS',
  photo: 'assets/profile.webp', // null shows the initials instead
  // second photo. it fades in and out with the portrait for two rounds (timing is at the top of components/portraitFade.js), and it is next in the picture viewer. remove the line to show only the portrait
  photoBack: {
    src: 'assets/profile-barong.webp',
    alt: 'Portrait of Vheejay Delacruz Sugay in a barong',
    caption: 'In barong',
  },
  // the role under the name in the Hero. it is hidden now, the loading screen (index.html) shows it. remove the "//" in front of roles to show it again
  // roles: ['IT Specialist'],
  // the small label above the name. remove the line to hide it
  status: 'Open to work',
  verse: { text: 'Commit your work to the Lord.', reference: 'Proverbs 16:3' },
  // personal statement in the hero, under the verse
  quote: {
    text: 'Success, for me, is about what you have done to help others, your community, and your family improve their lives. It’s not about having the things that I have. It’s about making them proud as time goes by and creating a positive change in their lives. That, for me, is the true meaning of success. You are successful because you helped them on their journey and contributed to their growth and achievements.',
    author: 'Vheejay Sugay',
  },
  // the place next to the role in the Hero. it is hidden now, remove the "//" in front of location to show it again
  // location: 'Caloocan City',
  email: 'sugayvheejay7@gmail.com',
  phone: '0919-764-3393',
  phoneHref: '+639197643393',
  linkedin: {
    label: 'Vheejay Sugay',
    url: 'https://www.linkedin.com/in/vheejay-sugay-ab219a398/',
  },
  // put the real GitHub url here, null shows a placeholder
  github: { label: 'JayAncoraimparo24', url: 'https://github.com/JayAncoraimparo24' },
  // the resume (one page). the Resume row in Let's Connect shows the image in a popup with a download button. null hides it
  // to change it, replace both files in assets/resume: the PDF (the real resume, its text can be selected) and a picture of its page (for the popup)
  resume: { url: 'assets/resume/Vheejay-Sugay-Resume.pdf', image: 'assets/resume/Vheejay-Sugay-Resume.webp' },
  // the contact form. both empty = it only prepares the message for Gmail or the email app, nothing is sent to a server.
  // fill both to send the message from the page, with Google reCAPTCHA (v3) keeping bots out. both values are public, the secret key never goes here.
  // recaptchaSiteKey: the site key from google.com/recaptcha/admin. endpoint: the web app address that checks it and emails you. steps: tools/contact-backend/README.md
  contactForm: { recaptchaSiteKey: '6Lfw-DwuAAAAAHY_4OG8A4UpMLfp-kFGWfxEDq17', endpoint: 'https://script.google.com/macros/s/AKfycbxScmBY6xuuF-AxXhGONLaHqTf0FvvrtHoxJ_8nurxBzM0Uez9A8esXX7c0tShtQla3MQ/exec' },
  summary:
    'Information Technology professional with experience in IT assistance, web development, and UI/UX. Builds user-friendly websites and writes technical documentation. Has led IT team projects and works well with different teams. Communicates in both English and Filipino. Fast learner, detail-oriented, adaptable, and responsible, with a willingness to learn new technologies.',
};

// same order as the sections on the page, so the links and the scrolling follow each other
// only the main places. the logo and name already go back to the top (Home)
export const navLinks = [
  { id: 'skills', label: 'Skills' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];
