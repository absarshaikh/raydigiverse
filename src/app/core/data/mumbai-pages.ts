export type MumbaiPage = {
  slug: string;
  label: string;
  title: string;
  description: string;
  keywords: string;
  heading: string;
  intro: string;
  sections: { heading: string; text: string; points: string[] }[];
  related: { label: string; path: string }[];
};

export const MUMBAI_PAGES: MumbaiPage[] = [
  {
    slug: 'application',
    label: 'Application',
    title: "Application Development in Mumbai | Ray's Digiverse",
    description:
      "Application development in Mumbai from Ray's Digiverse in Mira Road East. Business apps, portals and internal tools built around the way your team works.",
    keywords: 'application development Mumbai, business application Mumbai, web application Mumbai',
    heading: 'Application development for Mumbai businesses',
    intro:
      "Ray's Digiverse builds practical applications for teams in Mumbai. From Mira Road East, we plan the workflow first, then build a web application your staff and customers can use without a pile of spreadsheets.",
    sections: [
      {
        heading: 'What an application project can include',
        text: 'An application is useful when a website alone cannot hold the work. We scope the first version around the jobs people need to finish.',
        points: [
          'Customer or partner portals',
          'Internal dashboards and admin screens',
          'Forms, approvals and simple workflow tools',
          'Connections to the data or APIs you already use',
        ],
      },
      {
        heading: 'How we start an application in Mumbai',
        text: 'Share the process, the users and the result you need. We reply with a practical scope, then design and build in stages you can review.',
        points: [
          'A short discovery call or WhatsApp brief',
          'Screens and flows before the full build',
          'A maintainable stack your team can keep improving',
        ],
      },
    ],
    related: [
      { label: 'Web application development', path: '/services/web-application-development' },
      { label: 'Custom software development', path: '/services/custom-software-development' },
    ],
  },
  {
    slug: 'website',
    label: 'Website',
    title: "Website Development in Mumbai | Ray's Digiverse",
    description:
      "Website development in Mumbai by Ray's Digiverse. Clear company websites for startups and SMEs, with enquiry paths, mobile layouts and pages you can update.",
    keywords: 'website development Mumbai, website design Mumbai, company website Mumbai',
    heading: 'Website development for companies in Mumbai',
    intro:
      "A Mumbai business website should say what you do, who it is for, and how to get in touch. Ray's Digiverse builds that kind of site from Mira Road East: readable pages, a mobile layout and a clear enquiry path.",
    sections: [
      {
        heading: 'What a company website usually needs',
        text: 'Most teams need a small set of pages that load cleanly and explain the offer without clutter.',
        points: [
          'Home, services, about and contact pages',
          'Mobile-friendly layout and readable type',
          'Enquiry form, WhatsApp or call-to-action',
          'Titles and descriptions that search engines can index',
        ],
      },
      {
        heading: 'Built to stay usable after launch',
        text: 'We keep the structure simple so later edits, new service pages or a campaign page can be added without rebuilding the whole site.',
        points: [
          'Plain page structure and internal links',
          'Room for maintenance and content updates',
          'A contact path that works on a phone',
        ],
      },
    ],
    related: [
      { label: 'Website and e-commerce development', path: '/services/website-ecommerce' },
      { label: 'Website maintenance in Mumbai', path: '/mumbai/website-maintenance' },
    ],
  },
  {
    slug: 'website-maintenance',
    label: 'Website maintenance',
    title: "Website Maintenance in Mumbai | Ray's Digiverse",
    description:
      "Website maintenance in Mumbai from Ray's Digiverse. Content updates, page fixes and small improvements so a live site stays accurate after launch.",
    keywords: 'website maintenance Mumbai, website updates Mumbai, website support Mumbai',
    heading: 'Website maintenance for Mumbai sites',
    intro:
      "After a website goes live, the copy, offers and contact details still change. Ray's Digiverse helps Mumbai businesses keep those pages current. We work from Mira Road East and agree the maintenance scope before any update.",
    sections: [
      {
        heading: 'Maintenance work we can take on',
        text: 'Maintenance is the ongoing care of a site that is already published. The exact list depends on the site and the access you can provide.',
        points: [
          'Text, image and contact-detail updates',
          'Fixes for broken links or layout issues',
          'New sections on existing pages',
          'Checks after a content or offer change',
        ],
      },
      {
        heading: 'What we need from you',
        text: 'Send the change, the page it belongs on, and any deadline. We confirm what is included, then update the live pages.',
        points: [
          'Access to the current website',
          'The wording or files to publish',
          'A named person who can approve the change',
        ],
      },
    ],
    related: [
      { label: 'Website development in Mumbai', path: '/mumbai/website' },
      { label: 'Static content in Mumbai', path: '/mumbai/static-content' },
    ],
  },
  {
    slug: 'campaign-pages',
    label: 'Campaign pages',
    title: "Campaign Pages in Mumbai | Ray's Digiverse",
    description:
      "Campaign pages in Mumbai from Ray's Digiverse. Focused landing pages for an offer, event or enquiry drive, with one clear next step for visitors.",
    keywords: 'campaign pages Mumbai, landing page Mumbai, campaign landing page Mumbai',
    heading: 'Campaign pages for Mumbai offers and launches',
    intro:
      "A campaign page has one job: explain the offer and make the next step obvious. Ray's Digiverse builds these pages for Mumbai businesses that are running a short promotion, an event or an enquiry drive.",
    sections: [
      {
        heading: 'What belongs on a campaign page',
        text: 'The page should match the message people already saw in an ad, WhatsApp note or email. Extra navigation is kept light so the offer stays clear.',
        points: [
          'A headline that matches the campaign',
          'The offer, who it is for, and any real conditions you provide',
          'One primary action, such as an enquiry or WhatsApp message',
          'A short path back to the main website',
        ],
      },
      {
        heading: 'Useful for a limited run',
        text: 'Campaign pages can sit beside the main site and be updated or retired when the offer ends. We do not invent results, prices or deadlines you have not supplied.',
        points: [
          'Copy based on the brief you send',
          'Mobile layout for visitors arriving from a phone',
          'Internal links to the main service or contact page',
        ],
      },
    ],
    related: [
      { label: 'Website development in Mumbai', path: '/mumbai/website' },
      { label: 'Contact Ray\'s Digiverse', path: '/contact' },
    ],
  },
  {
    slug: 'about-us-pages',
    label: 'About us pages',
    title: "Simple About Us Pages in Mumbai | Ray's Digiverse",
    description:
      "Simple about us pages in Mumbai by Ray's Digiverse. A short company page that says who you are, what you do and how a visitor can contact you.",
    keywords: 'about us page Mumbai, simple about page Mumbai, company about page Mumbai',
    heading: 'Simple about us pages for Mumbai companies',
    intro:
      "Some businesses need a clear about us page more than a large website. Ray's Digiverse writes and builds a simple about page for Mumbai companies, using only the facts you provide.",
    sections: [
      {
        heading: 'What a simple about page covers',
        text: 'The page should answer the questions a first-time visitor asks, in plain language.',
        points: [
          'Who the business is and where it works',
          'What you offer, in a short paragraph',
          'How to contact you',
          'A link back to services or the home page',
        ],
      },
      {
        heading: 'Facts stay yours',
        text: 'We do not add client names, reviews, awards or rankings unless you supply them and ask for them to be published.',
        points: [
          'Copy drafted from your notes',
          'A layout that matches a small company site',
          'Contact details you approve before publish',
        ],
      },
    ],
    related: [
      { label: 'About Ray\'s Digiverse', path: '/about' },
      { label: 'Website development in Mumbai', path: '/mumbai/website' },
    ],
  },
  {
    slug: 'static-content',
    label: 'Static content',
    title: "Static Content Pages in Mumbai | Ray's Digiverse",
    description:
      "Static content pages in Mumbai from Ray's Digiverse. Service notes, FAQs, policy text and location pages that stay simple to read and easy to update.",
    keywords: 'static content Mumbai, static website pages Mumbai, content pages Mumbai',
    heading: 'Static content pages for Mumbai websites',
    intro:
      "Static content is the set of pages that explain a business without a complex application behind them. Ray's Digiverse prepares and publishes these pages for Mumbai websites, from Mira Road East.",
    sections: [
      {
        heading: 'Pages that work well as static content',
        text: 'These pages are useful when the information changes rarely and visitors mainly need to read it.',
        points: [
          'Service explanations',
          'Frequently asked questions',
          'Location, hours or contact notes you provide',
          'Policy or process pages',
        ],
      },
      {
        heading: 'Written to be indexed and maintained',
        text: 'Each page gets its own heading, a clear description and links to related pages, so people and search engines can find the right text.',
        points: [
          'Unique title and heading for each page',
          'Internal links to services and contact',
          'Updates handled through website maintenance when the facts change',
        ],
      },
    ],
    related: [
      { label: 'Website maintenance in Mumbai', path: '/mumbai/website-maintenance' },
      { label: 'Simple about us pages in Mumbai', path: '/mumbai/about-us-pages' },
    ],
  },
];

export function mumbaiPageBySlug(slug: string): MumbaiPage | undefined {
  return MUMBAI_PAGES.find((page) => page.slug === slug);
}
