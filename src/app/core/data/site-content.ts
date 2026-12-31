import {
  IndustryItem,
  ServiceItem,
  TechGroup,
  WorkItem,
} from '../models/site.models';

export const CAPABILITIES = [
  'Custom Software Development',
  'Web & SaaS Applications',
  'Digital Product Engineering',
];

export const SERVICES: ServiceItem[] = [
  {
    slug: 'custom-software-development',
    title: 'Custom Software Development',
    heading: 'Custom software development for startups and SMEs',
    summary:
      'Business applications, portals and tools designed around the way your organisation actually works.',
    intro:
      'As a custom software development company, we design and build software that fits your operations, teams and growth plans. Every engagement starts with the business problem, then moves into a practical architecture your people can adopt.',
    offerings: [
      'Business management applications',
      'Enterprise portals',
      'Administrative dashboards',
      'Workflow automation',
      'Custom business tools',
    ],
    outcomes: [
      'Replace spreadsheets and disconnected tools with one reliable system.',
      'Give teams clearer visibility into operations and decisions.',
      'Build a foundation that can grow with new users, processes and integrations.',
    ],
  },
  {
    slug: 'web-application-development',
    title: 'Web Application Development',
    heading: 'Custom web application development',
    summary:
      'Responsive, data-driven web applications for customers, partners and internal teams.',
    intro:
      'Our custom web application development covers customer portals and enterprise platforms. We build applications that are fast, secure and easy to use across devices.',
    offerings: [
      'Customer portals',
      'Business dashboards',
      'Data-driven applications',
      'Enterprise web platforms',
      'Responsive applications',
    ],
    outcomes: [
      'Deliver a consistent experience on desktop, tablet and mobile.',
      'Connect applications to the data and APIs your business already uses.',
      'Ship interfaces that reduce training time and support load.',
    ],
  },
  {
    slug: 'saas-product-development',
    title: 'SaaS & Product Development',
    heading: 'MVP development for startups',
    summary:
      'Subscription platforms, MVPs and product modernisation for teams ready to launch or scale.',
    intro:
      'MVP development for startups starts here: we help founders turn an idea into a working digital product, with the architecture needed for subscriptions, tenants and integrations.',
    offerings: [
      'Subscription-based platforms',
      'Multi-tenant architecture',
      'SaaS MVP development',
      'Product modernization',
      'Third-party integrations',
    ],
    outcomes: [
      'Launch an MVP that validates demand without overbuilding.',
      'Prepare the product for paying customers, roles and billing workflows.',
      'Modernise an existing product without disrupting current users.',
    ],
  },
  {
    slug: 'website-ecommerce',
    title: 'Website & E-commerce Development',
    heading: 'Website development for startups and SMEs in India',
    summary:
      'Corporate websites, catalogues and storefronts with a premium, conversion-focused experience.',
    intro:
      'As a website development company in India, we create brand sites and storefronts that present products clearly, load quickly and make it easy for customers to enquire or buy.',
    offerings: [
      'Corporate websites',
      'E-commerce platforms',
      'Product catalogues',
      'Online storefronts',
      'Custom shopping experiences',
    ],
    outcomes: [
      'Present your brand with a distinctive, professional digital presence.',
      'Make products easy to browse, compare and purchase.',
      'Support SEO, performance and enquiry generation from day one.',
    ],
  },
  {
    slug: 'hybrid-mobile-applications',
    title: 'Hybrid Mobile Applications',
    heading: 'Business mobile app development',
    summary:
      'Cross-platform applications for shopping, recharge and customer-facing business use.',
    intro:
      'We build hybrid mobile applications that reach customers on the devices they already use, with one maintainable codebase.',
    offerings: [
      'Shopping applications',
      'Recharge applications',
      'Customer-facing business apps',
      'Cross-platform applications',
    ],
    outcomes: [
      'Launch on iOS and Android without maintaining two separate products.',
      'Connect the app to existing catalogues, payments and business systems.',
      'Give customers a faster path to browse, order and return.',
    ],
  },
  {
    slug: 'ai-business-automation',
    title: 'AI & Business Automation',
    heading: 'AI automation for growing businesses',
    summary:
      'Practical AI integrations and workflow automation that reduce manual work.',
    intro:
      'We apply AI and automation where they create measurable operational value: assistants, document handling and process optimisation.',
    offerings: [
      'AI integrations',
      'Intelligent assistants',
      'Document automation',
      'Workflow optimization',
      'Business process automation',
    ],
    outcomes: [
      'Reduce repetitive administrative work across teams.',
      'Surface information faster for customers and staff.',
      'Introduce automation in stages, with clear controls and review.',
    ],
  },
];

export const INDUSTRIES: IndustryItem[] = [
  {
    slug: 'healthcare',
    title: 'Healthcare & Wellness',
    summary:
      'Digital platforms, clinic management systems and healthcare applications.',
    points: [
      'Clinic and operations management systems',
      'Patient and customer-facing applications',
      'Secure workflows for sensitive operational data',
    ],
  },
  {
    slug: 'banking-fintech',
    title: 'Banking & Fintech',
    summary:
      'Financial dashboards, business applications and digital workflow solutions.',
    points: [
      'Operational and reporting dashboards',
      'Internal business applications',
      'Digitised approval and workflow processes',
    ],
  },
  {
    slug: 'retail-ecommerce',
    title: 'Retail & E-commerce',
    summary:
      'Online storefronts, inventory applications and customer engagement platforms.',
    points: [
      'Online storefronts and catalogues',
      'Inventory and order applications',
      'Customer engagement experiences',
    ],
  },
  {
    slug: 'jewellery-lifestyle',
    title: 'Jewellery & Lifestyle',
    summary:
      'Premium product catalogues, digital storefronts and interactive shopping experiences.',
    points: [
      'Premium product presentation',
      'Interactive catalogue experiences',
      'Responsive shopping journeys',
    ],
  },
  {
    slug: 'startups-smes',
    title: 'Startups & SMEs',
    summary:
      'MVP development, business applications and digital transformation.',
    points: [
      'MVP and first-product development',
      'Business applications for growing teams',
      'Modernisation of existing systems',
    ],
  },
  {
    slug: 'business-services',
    title: 'Business Services',
    summary:
      'Portals, internal tools and digital workflows for service-led organisations.',
    points: [
      'Client and partner portals',
      'Internal management systems',
      'Process and document workflows',
    ],
  },
];

export const OWNED_WORK: WorkItem[] = [
  {
    name: 'Fruzzo Beverages',
    type: 'owned',
    category: 'Independent brand and digital venture',
    description:
      'An independently developed beverage brand with a digital presence, product presentation and online brand experience.',
    href: 'https://fruzzo.in',
    hrefLabel: 'Visit fruzzo.in',
  },
  {
    name: 'Nizam Jewellers',
    type: 'owned',
    category: 'Independent digital venture',
    description:
      'A premium jewellery website featuring custom visual design, interactive product experiences and responsive layouts.',
    href: 'https://nizamjewellers.in',
    hrefLabel: 'Visit nizamjewellers.in',
  },
];

export const EXPERIENCE_WORK: WorkItem[] = [
  {
    name: 'Healthcare Technology',
    type: 'experience',
    category: 'Aditya Birla Health Insurance',
    description:
      "Professional contribution to healthcare technology systems. This reflects the founder's previous engagement and is not a direct Ray's Digiverse client project.",
    href: 'https://www.adityabirlahealthinsurance.com',
    hrefLabel: 'Reference: adityabirlahealthinsurance.com',
  },
  {
    name: 'Banking Technology',
    type: 'experience',
    category: 'RBL Bank',
    description:
      "Professional contribution to banking technology systems. This reflects the founder's previous engagement and is not a direct Ray's Digiverse client project.",
    href: 'https://www.rblbank.com',
    hrefLabel: 'Reference: rblbank.com',
  },
];

export const ADDITIONAL_EXPERIENCE = [
  'PwC',
  'Saudi Aramco',
  'Accenture',
  'Motilal Oswal',
];

export const ADDITIONAL_APPLICATIONS = [
  'Recharge and shopping hybrid applications',
  'Custom business tools',
  'Internal management systems',
  'Enterprise dashboards',
  'API-driven web applications',
];

export const TECH_GROUPS: TechGroup[] = [
  {
    title: 'Frontend',
    items: [
      'Angular',
      'TypeScript',
      'JavaScript',
      'HTML5',
      'CSS3',
      'SCSS',
      'Tailwind CSS',
    ],
  },
  {
    title: 'Backend',
    items: ['.NET Core', 'C#', 'Node.js', 'REST APIs'],
  },
  {
    title: 'Databases',
    items: ['SQL Server', 'PostgreSQL', 'MongoDB'],
  },
  {
    title: 'Cloud & DevOps',
    items: ['AWS', 'Azure', 'Docker', 'GitHub Actions', 'CI/CD'],
  },
  {
    title: 'Architecture',
    items: [
      'Standalone Angular applications',
      'Modular architecture',
      'Micro frontends',
      'API integrations',
      'Scalable application design',
    ],
  },
];

export const HOME_TECH = [
  'Angular',
  'TypeScript',
  'JavaScript',
  '.NET Core',
  'C#',
  'Node.js',
  'SQL Server',
  'PostgreSQL',
  'MongoDB',
  'AWS',
  'Azure',
];

export const PROCESS = [
  {
    step: '01',
    title: 'Discover',
    text: 'Understand the business, users, constraints and the outcome that matters.',
  },
  {
    step: '02',
    title: 'Strategize',
    text: 'Define scope, architecture and a delivery plan that matches the opportunity.',
  },
  {
    step: '03',
    title: 'Design',
    text: 'Shape flows and interfaces that are clear, usable and on-brand.',
  },
  {
    step: '04',
    title: 'Develop',
    text: 'Build in focused increments with quality, security and maintainability in view.',
  },
  {
    step: '05',
    title: 'Deliver',
    text: 'Launch with testing, documentation and a clean handover.',
  },
  {
    step: '06',
    title: 'Support',
    text: 'Stay available for improvements, maintenance and the next stage of growth.',
  },
];

export const VALUES = [
  {
    title: 'Innovation',
    text: 'We look for practical ways to improve products, processes and customer experience.',
  },
  {
    title: 'Transparency',
    text: 'Scope, progress and decisions stay visible so stakeholders can act with confidence.',
  },
  {
    title: 'Quality',
    text: 'We care about structure, usability and the details that make software reliable.',
  },
  {
    title: 'Accountability',
    text: 'We take ownership of commitments, communication and the work we deliver.',
  },
  {
    title: 'Continuous Improvement',
    text: 'Every release is a chance to refine the product and the way we build it.',
  },
  {
    title: 'Customer Success',
    text: 'The measure of our work is whether it helps the business operate and grow.',
  },
];

export const BUDGETS = [
  'Under ₹2 lakh',
  '₹2–5 lakh',
  '₹5–10 lakh',
  '₹10 lakh+',
  "Let's discuss",
];

export function serviceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES.find((item) => item.slug === slug);
}
