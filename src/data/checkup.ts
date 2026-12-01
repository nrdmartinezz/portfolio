import { galleryProjects } from './gallery';
import type { Faq } from './services';

export const checkupCta = 'Book a 15-minute call';

export const checkupHero = {
  kicker: 'Practice Website Checkup',
  headline: 'Your website should book consultations, not just look nice.',
  subhead:
    'I design and build custom websites for independent orthodontic practices in Southern California. Start with a $750 Practice Website Checkup.',
  price: 'Practice Website Checkup — $750',
};

export const checkupProof = {
  result: 'These sites were rebuilt so patients can find the office and start a consultation.',
};

const checkupClientSlugs = [
  'quest-orthodontics',
  'smile-worthy-orthodontics',
  'ehrmantrout-orthodontics',
  'touchstone-orthodontics',
  'myorthodontist',
] as const;

export const checkupClients = checkupClientSlugs.map((slug) => {
  const project = galleryProjects.find((item) => item.slug === slug);
  if (!project) {
    throw new Error(`Missing orthodontic client: ${slug}`);
  }
  return {
    title: project.title,
    image: project.image,
    imageAlt: project.imageAlt,
    tone: project.tone,
  };
});

export const checkupProblem = {
  heading: 'The site looks fine. Patients still do not book.',
  body: 'The booking path is buried. The pricing page is missing. Or the before-and-after gallery is old. A nice homepage does not fix that.',
};

export const checkupIncludes = {
  heading: 'What the checkup includes',
  intro: 'You get a short video and a two-page report. I look at these eight things:',
  items: [
    'A 3 to 5 minute video',
    'A two-page report',
    'Mobile speed',
    'The booking path',
    'Treatment pages',
    'Local search',
    'Your Google Business Profile',
    'Two competitors',
  ],
};

export const checkupFit = {
  heading: 'Who this is for',
  forLabel: 'For',
  forBody: 'Doctor-owned practices with one to three locations.',
  notLabel: 'Not for',
  notBody: 'Corporate and DSO locations that buy through headquarters.',
};

export const checkupCase = {
  heading: 'One practice site',
  name: 'Quest Orthodontics',
  problemLabel: 'The problem',
  problem:
    'Quest was an established practice. The site did not make it easy to find the doctors and start a consultation.',
  changeLabel: 'What changed',
  change:
    'I built a new website. Visitors can find the doctors, see the technology, and take the next step.',
  resultLabel: 'The result',
  result: 'Visitors can find the doctors and start a consultation.',
};

export const checkupProcess = {
  heading: 'How a project moves',
  intro: 'The checkup is the first step. A new site, if you want one, follows this path.',
  steps: ['Checkup', 'Proposal', 'Design', 'Build', 'Launch', 'Care plan'],
  care: 'The care plan is help after launch. I can host the site, make small edits, and check that booking still works.',
};

export const checkupPrice = {
  heading: 'The price',
  anchor: 'Website projects start at $8,000.',
  offer: 'Practice Website Checkup — $750.',
};

export const checkupFaqs = [
  {
    question: 'How long does it take?',
    answer: 'The video and the two-page report come within five business days of the call.',
  },
  {
    question: 'Do you work with our practice-management software?',
    answer:
      'The site connects to the booking link or form your practice already uses. I do not replace your practice software.',
  },
  {
    question: 'Do you handle HIPAA forms?',
    answer:
      'A form can live on the site. If it collects health information, it should go to your practice software or a form tool that signs a HIPAA agreement.',
  },
  {
    question: 'What happens after launch?',
    answer:
      'You can keep a care plan. That covers hosting, small edits, and a check that booking still works.',
  },
] as const satisfies readonly Faq[];

export const checkupBook = {
  heading: 'Book a 15-minute call',
  note: 'Send the form. Then pick a time on the calendar below.',
};

export const checkupThanks = {
  title: 'Call time — Practice Website Checkup',
  description: 'Your note is in. Pick a time for a 15-minute call.',
  kicker: 'Note received',
  heading: 'Thanks. Pick a time to talk.',
  note: 'I have your note. I will reply by email. The next step is a 15-minute call. Choose a time below.',
};
