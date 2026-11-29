import { work } from './home';

export interface GalleryProject {
  slug: string;
  number: string;
  title: string;
  category: string;
  description: string;
  focus?: string;
  url: string;
  domain: string;
  image: string;
  imageAlt: string;
  previewDomain?: string;
  comparison?: {
    before: { image: string; alt: string; domain: string };
    after: { image: string; alt: string; domain: string };
  };
  tone: 'yellow' | 'blue' | 'red';
  fullPage: boolean;
}

const [quest, myortho, kirkco] = work.featured;
const [smileworthy, ehrmantrout, brightlife, peninsula, touchstone] = work.additional;

/** Project facts are taken from the existing portfolio; screenshots are visual records of the sites. */
export const galleryProjects: GalleryProject[] = [
  {
    slug: 'quest-orthodontics',
    number: quest.number,
    title: quest.title,
    category: quest.category,
    description: quest.description,
    focus: quest.outcome,
    url: quest.url,
    domain: quest.domain,
    image: '/images/gallery/quest.webp',
    imageAlt: 'Screenshot of the Quest Orthodontics website',
    tone: quest.tone,
    fullPage: true,
  },
  {
    slug: 'myorthodontist',
    number: myortho.number,
    title: myortho.title,
    category: myortho.category,
    description: myortho.description,
    focus: myortho.outcome,
    url: myortho.url,
    domain: myortho.domain,
    image: '/images/gallery/myortho-after.webp',
    imageAlt: 'Screenshot of the redesigned MyOrthodontist site at site.myorthodontistnc.com',
    previewDomain: 'site.myorthodontistnc.com',
    comparison: {
      before: {
        image: '/images/gallery/myortho.webp',
        alt: 'MyOrthodontist website before the redesign',
        domain: 'myorthodontistnc.com',
      },
      after: {
        image: '/images/gallery/myortho-after.webp',
        alt: 'MyOrthodontist website after the redesign',
        domain: 'site.myorthodontistnc.com',
      },
    },
    tone: myortho.tone,
    fullPage: true,
  },
  {
    slug: 'kirkco-corporation',
    number: kirkco.number,
    title: kirkco.title,
    category: kirkco.category,
    description: kirkco.description,
    focus: kirkco.outcome,
    url: kirkco.url,
    domain: kirkco.domain,
    image: '/images/gallery/kirkco.webp',
    imageAlt: 'Screenshot of the Kirkco Corporation website',
    tone: kirkco.tone,
    fullPage: true,
  },
  {
    slug: 'smile-worthy-orthodontics',
    number: smileworthy.number,
    title: smileworthy.title,
    category: 'Healthcare · Orthodontic practice website',
    description: smileworthy.meta,
    url: smileworthy.url,
    domain: 'smileworthyortho.com',
    image: '/images/gallery/smileworthy.webp',
    imageAlt: 'Screenshot of the Smile Worthy Orthodontics website',
    tone: 'yellow',
    fullPage: true,
  },
  {
    slug: 'ehrmantrout-orthodontics',
    number: ehrmantrout.number,
    title: ehrmantrout.title,
    category: 'Healthcare · Orthodontic practice website',
    description: ehrmantrout.meta,
    url: ehrmantrout.url,
    domain: 'ehrmantroutorthodontics.com',
    image: '/images/gallery/ehrmantrout.webp',
    imageAlt: 'Screenshot of the Ehrmantrout Orthodontics website',
    tone: 'blue',
    fullPage: true,
  },
  {
    slug: 'bright-life-chiropractic',
    number: brightlife.number,
    title: brightlife.title,
    category: 'Healthcare · Chiropractic website',
    description: brightlife.meta,
    url: brightlife.url,
    domain: 'brightlifechiropractic.com',
    image: '/images/gallery/brightlife.webp',
    imageAlt: 'Screenshot of the Bright Life Chiropractic website',
    tone: 'red',
    fullPage: true,
  },
  {
    slug: 'peninsula-pavers',
    number: peninsula.number,
    title: peninsula.title,
    category: 'Local service · Hardscape company website',
    description:
      'Peninsula Pavers builds patios, driveways, and outdoor living spaces around Traverse City. I designed the site and built it in Astro so the work, the process, and a request for an estimate stay easy to find.',
    focus: 'Astro build · Service-led layout',
    url: peninsula.url,
    domain: 'peninsulapavers.com',
    image: '/images/gallery/peninsula-pavers.webp',
    imageAlt: 'Screenshot of the Peninsula Pavers website',
    tone: 'yellow',
    fullPage: true,
  },
  {
    slug: 'touchstone-orthodontics',
    number: touchstone.number,
    title: touchstone.title,
    category: 'Healthcare · Orthodontic practice website',
    description:
      'Touchstone Orthodontics sees patients in Atlanta and Vinings. I designed and built the site so visitors can understand Invisalign and braces, find the office, and start a consultation.',
    focus: 'Practice website · Consultation path',
    url: touchstone.url,
    domain: 'touchstonesmiles.com',
    image: '/images/gallery/touchstone.webp',
    imageAlt: 'Screenshot of the Touchstone Orthodontics website',
    tone: 'blue',
    fullPage: true,
  },
];
