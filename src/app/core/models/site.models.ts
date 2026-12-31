export type NavItem = {
  label: string;
  path: string;
};

export type ServiceItem = {
  slug: string;
  title: string;
  heading: string;
  summary: string;
  intro: string;
  offerings: string[];
  outcomes: string[];
};

export type IndustryItem = {
  slug: string;
  title: string;
  summary: string;
  points: string[];
};

export type WorkItem = {
  name: string;
  type: 'owned' | 'experience';
  category: string;
  description: string;
  href?: string;
  hrefLabel?: string;
};

export type TechGroup = {
  title: string;
  items: string[];
};

export type PageSeo = {
  title: string;
  description: string;
  path: string;
  keywords?: string;
  robots?: string;
};
