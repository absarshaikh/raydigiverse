export const SITE = {
  name: "Ray's Digiverse",
  legalName: "Ray's Digiverse",
  tagline: 'Turning Ideas Into Digital Reality.',
  positioning: 'Technology & Software Development Company',
  url: 'https://raysdigiverse.com',
  locale: 'en_IN',
  email: '',
  emailDisplay: 'Use the contact chat or WhatsApp',
  phoneDisplay: '+91 8655336637',
  whatsappNumber: '918655336637',
  linkedinUrl: '',
  location: 'Mira Road East, Maharashtra, India',
  locationShort: 'India',
  googleAnalyticsId: 'G-FGLLLWYY41',
} as const;

export const NAV: { label: string; path: string }[] = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Industries', path: '/industries' },
  { label: 'Our Work', path: '/work' },
  { label: 'Technologies', path: '/technologies' },
  { label: 'Contact', path: '/contact' },
];

export const PRIMARY_CTA = {
  label: "Let's Discuss Your Project",
  path: '/contact',
};

export const SECONDARY_CTA = {
  label: 'Explore Our Work',
  path: '/work',
};

export function whatsappHref(message?: string): string {
  const text =
    message ??
    "Hello Ray's Digiverse, I would like to discuss a software project.";
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function absoluteUrl(path = ''): string {
  const clean = path.replace(/^\//, '');
  return clean ? `${SITE.url}/${clean}` : SITE.url;
}
