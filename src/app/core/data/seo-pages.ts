import { PageSeo } from '../models/site.models';

const BRAND = "Ray's Digiverse";

export const DEFAULT_KEYWORDS =
  'custom software development company, software development services, web application development, website development company India, custom web application development, MVP development for startups, Angular web development';

export const PAGE_SEO = {
  home: {
    title: `Mumbai Websites, Applications & Content | ${BRAND}`,
    description:
      "Ray's Digiverse in Mira Road East builds applications, websites, website maintenance, campaign pages, about us pages and static content for businesses in Mumbai.",
    path: '',
    keywords:
      'application development Mumbai, website development Mumbai, website maintenance Mumbai, campaign pages Mumbai, about us pages Mumbai, static content Mumbai',
  },
  mumbai: {
    title: `Mumbai Website and Application Services | ${BRAND}`,
    description:
      "Mumbai services from Ray's Digiverse: application development, websites, website maintenance, campaign pages, simple about us pages and static content.",
    path: 'mumbai',
    keywords:
      'website development Mumbai, application development Mumbai, website maintenance Mumbai, campaign pages Mumbai',
  },
  about: {
    title: `Founder-Led Software Studio in India | ${BRAND}`,
    description:
      "Meet the founder-led team behind Ray's Digiverse. Software development services shaped by enterprise delivery and independent product work for growing firms.",
    path: 'about',
    keywords: 'software development services, custom software for startups, founder-led software studio India',
  },
  services: {
    title: `Software Development Services for SMEs | ${BRAND}`,
    description:
      'Software development services for startups and SMEs: custom software, custom web application development, websites, SaaS MVPs, mobile apps and automation.',
    path: 'services',
    keywords: DEFAULT_KEYWORDS,
  },
  industries: {
    title: `Healthcare, Fintech & Retail Software | ${BRAND}`,
    description:
      'Healthcare software development, fintech software development and retail software development for startups and SMEs that need reliable, enquiry-ready systems.',
    path: 'industries',
    keywords:
      'healthcare software development, fintech software development, retail software development, custom software for startups',
  },
  work: {
    title: `Startup Websites & Software Projects | ${BRAND}`,
    description:
      "See founder-owned websites such as Fruzzo and Nizam Jewellers, plus enterprise delivery. Proof of website development and custom software for growing firms.",
    path: 'work',
    keywords: 'professional website for small business, website development company India, custom software development company',
  },
  technologies: {
    title: `Angular Web Development & SSR Stack | ${BRAND}`,
    description:
      'Angular web development with TypeScript, SSR and prerender for SEO-friendly sites, plus .NET, Node.js, SQL Server, PostgreSQL, MongoDB, AWS and Azure.',
    path: 'technologies',
    keywords: 'Angular web development, SSR prerender SEO-friendly sites, custom web application development',
  },
  contact: {
    title: `Discuss Your Software or Website Project | ${BRAND}`,
    description:
      'Tell us about your MVP, custom software or professional website for small business. Startups and SMEs can book a discovery call or WhatsApp our India team.',
    path: 'contact',
    keywords: 'custom software development company, MVP development for startups, website development company India',
  },
  demo: {
    title: `Ridge Ride Offroad Bike Game Demo | ${BRAND}`,
    description:
      'Play Ridge Ride, an original browser game demo from Ray\'s Digiverse. Ride offroad trails, clear bumps and hurdles, and keep a session top score.',
    path: 'demo',
    keywords: 'browser game demo, interactive web demo, custom web application development',
  },
  notFound: {
    title: `Page Not Found | ${BRAND}`,
    description:
      "The page you requested is not on Ray's Digiverse. Return home or contact us about custom software, websites, MVPs or web application development for your team.",
    path: '404',
    robots: 'noindex, follow',
  },
} as const satisfies Record<string, PageSeo>;

export const SERVICE_SEO: Record<string, PageSeo> = {
  'custom-software-development': {
    title: `Custom Software Development Company | ${BRAND}`,
    description:
      'Custom software development company for startups and SMEs. Business apps, portals and dashboards built around your workflow, with a maintainable architecture.',
    path: 'services/custom-software-development',
    keywords: 'custom software development company, custom software for startups, software development services',
  },
  'web-application-development': {
    title: `Custom Web Application Development | ${BRAND}`,
    description:
      'Custom web application development for portals, dashboards and business platforms. Responsive Angular apps that stay fast, secure and easy for teams to use.',
    path: 'services/web-application-development',
    keywords: 'web application development, custom web application development, Angular web development',
  },
  'saas-product-development': {
    title: `MVP Development for Startups | ${BRAND}`,
    description:
      'MVP development for startups: SaaS products, subscriptions and integrations. Launch a focused first version, then scale with a maintainable product stack.',
    path: 'services/saas-product-development',
    keywords: 'MVP development for startups, custom software for startups, SaaS application development',
  },
  'website-ecommerce': {
    title: `Website Development Company India | ${BRAND}`,
    description:
      'Website development company in India for startups and SMEs. Professional websites, catalogues and storefronts that look credible and stay enquiry-ready.',
    path: 'services/website-ecommerce',
    keywords: 'website development company India, professional website for small business, custom website for small business',
  },
  'hybrid-mobile-applications': {
    title: `Business Mobile App Development | ${BRAND}`,
    description:
      'Hybrid mobile app development for shopping, recharge and customer apps. One maintainable codebase for iOS and Android, connected to your existing systems.',
    path: 'services/hybrid-mobile-applications',
    keywords: 'mobile app development services, hybrid mobile applications, software development services',
  },
  'ai-business-automation': {
    title: `AI Automation for Growing Businesses | ${BRAND}`,
    description:
      'Practical AI and workflow automation for SMEs: assistants, document handling and process optimisation that reduce manual work without disrupting operations.',
    path: 'services/ai-business-automation',
    keywords: 'software development services, business process automation, custom software development company',
  },
};

export function serviceSeo(slug: string): PageSeo | undefined {
  return SERVICE_SEO[slug];
}
