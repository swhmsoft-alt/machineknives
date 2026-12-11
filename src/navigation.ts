import { getPermalink, getBlogPermalink, getAsset } from './utils/permalinks';
import { buildCategoryHref } from './utils/products';
import { TOPICS, topicHrefFor, topicsIndexHref } from './data/topics';
import { CUSTOM_SUBTOPICS } from './data/_custom-cluster';
import { CUSTOM_MEGA_MENU } from './data/_custom-mega-menu';
import { APPLICATION_LINES } from './data/_applications-cluster';
import { PRODUCT_NAV_GROUPS } from './data/_product-nav';

export const headerData = {
  links: [
    {
      // Two-dimension product taxonomy: "Blades By Shape" and "Blades By
      // Industry". Text-only entries have no route yet — they are rendered
      // as plain, non-clickable labels. The five catalogue categories that
      // already exist keep their existing URLs (see src/data/_product-nav.ts).
      text: 'Products',
      href: getPermalink('/products'),
      groups: PRODUCT_NAV_GROUPS,
    },
    {
      // /custom/ — the custom blade guide silo (hub + 5 chapters +
      // 11 detailed pages). Independent from the catalogue.
      // The `mega` payload turns this entry into the wide desktop panel
      // (hub band + 5 technical cards); `links` stays as the plain chapter
      // list used by the footer / other consumers.
      text: 'Custom Blade Guide',
      href: getPermalink('/custom'),
      mega: CUSTOM_MEGA_MENU,
      links: CUSTOM_SUBTOPICS.map((topic) => ({
        text: topic.title,
        href: getPermalink(`/custom/${topic.slug}`),
      })),
    },
    {
      text: 'Industries',
      href: getPermalink('/industries'),
      links: [
        { text: 'Printing & Packaging', href: getPermalink('/industries/printing-packaging') },
        { text: 'Paper & Tissue', href: getPermalink('/industries/paper-tissue') },
        { text: 'Food Processing', href: getPermalink('/industries/food-processing') },
        { text: 'Plastics Recycling', href: getPermalink('/industries/plastics-recycling') },
        { text: 'Converting', href: getPermalink('/industries/converting') },
        { text: 'Metalworking', href: getPermalink('/industries/metalworking') },
        // /replacement/ — the fast-track replacement entry (task layer of the
        // theme model, docs/01-网站战略方向.md §2). It lives under Industries
        // because the buyer arrives with a machine, not a blade geometry.
        { text: 'Replacement Blades', href: getPermalink('/replacement') },
      ],
    },
    {
      // /applications/ — the buyer-dimension silo (application × material ×
      // machine). Sits next to /industries/ because a buyer chooses a knife
      // either by the sector they work in or by the line they run.
      text: 'Applications',
      href: getPermalink('/applications'),
      links: [
        { text: 'All Production Lines', href: getPermalink('/applications') },
        ...APPLICATION_LINES.map((line) => ({
          text: line.title,
          href: getPermalink(`/applications/${line.slug}`),
        })),
      ],
    },
    {
      text: 'About',
      href: getPermalink('/about'),
    },
    // NOTE: the "Blog" entry (and its 9-topic dropdown) used to live here.
    // It has been moved to the footer as a dedicated "Blog" column, so the
    // top navigation stays focused on the buying journey.
  ],
  actions: [{ text: 'Request a Quote', href: getPermalink('/contact'), icon: 'tabler:mail' }],
};

export const footerData = {
  links: [
    {
      title: 'Products',
      links: [
        { text: 'Circular Blades', href: buildCategoryHref('circular') },
        { text: 'Straight Blades', href: buildCategoryHref('straight') },
        { text: 'Serrated Blades', href: buildCategoryHref('serrated') },
        { text: 'Shear Blades', href: buildCategoryHref('shear') },
        { text: 'Granulator Blades', href: buildCategoryHref('granulator') },
        // See the header note: the custom category lives at /custom/, which is
        // listed under "Custom Engineering" below.
      ],
    },
    {
      title: 'Industries',
      links: [
        { text: 'Printing & Packaging', href: getPermalink('/solutions#printing-packaging') },
        { text: 'Paper & Tissue', href: getPermalink('/solutions#paper-tissue') },
        { text: 'Food Processing', href: getPermalink('/solutions#food-processing') },
        { text: 'Plastics Recycling', href: getPermalink('/solutions#plastics-recycling') },
        { text: 'Converting', href: getPermalink('/solutions#converting') },
        { text: 'Metalworking', href: getPermalink('/solutions#metalworking') },
      ],
    },
    {
      // Buyer-dimension silo — application (line) × material × machine.
      title: 'Applications',
      links: [
        { text: 'All Production Lines', href: getPermalink('/applications') },
        ...APPLICATION_LINES.map((line) => ({
          text: line.title,
          href: getPermalink(`/applications/${line.slug}`),
        })),
      ],
    },
    {
      // Custom blade guide silo — engineering method, not catalogue SKUs.
      title: 'Custom Blade Guide',
      links: [
        { text: 'Custom Blade Guide Hub', href: getPermalink('/custom') },
        ...CUSTOM_SUBTOPICS.map((topic) => ({
          text: topic.title,
          href: getPermalink(`/custom/${topic.slug}`),
        })),
      ],
    },
    {
      // Blog column — moved here from the main navigation, together with the
      // 9-topic dropdown it used to own. The first link is a high-level
      // "All posts" entry; the second is the sitemap-style /blog/topics/
      // index; the rest go straight to the individual topic category pages.
      title: 'Blog',
      links: [
        { text: 'All Posts', href: getBlogPermalink() },
        { text: 'Browse All Topics', href: topicsIndexHref() },
        ...TOPICS.map((t) => ({ text: t.title, href: topicHrefFor(t) })),
      ],
    },
    {
      title: 'Company',
      links: [
        { text: 'About', href: getPermalink('/about') },
        { text: 'Services', href: getPermalink('/services') },
        { text: 'Solutions', href: getPermalink('/solutions') },
        // The "Blog" link moved to its own footer column (see below).
        { text: 'Contact', href: getPermalink('/contact') },
      ],
    },
    {
      title: 'Support',
      links: [
        { text: 'Technical Specs', href: getPermalink('/products') },
        { text: 'Quality & Certifications', href: getPermalink('/quality') },
        { text: 'Replacement Blades', href: getPermalink('/replacement') },
        { text: 'Request a Quote', href: getPermalink('/contact') },
        { text: 'Material Guide', href: getPermalink('/solutions#materials') },
        { text: 'Maintenance Guide', href: getPermalink('/services#maintenance') },
      ],
    },
  ],
  secondaryLinks: [
    { text: 'Terms', href: getPermalink('/terms') },
    { text: 'Privacy Policy', href: getPermalink('/privacy') },
  ],
  socialLinks: [
    { ariaLabel: 'LinkedIn', icon: 'tabler:brand-linkedin', href: '#' },
    { ariaLabel: 'YouTube', icon: 'tabler:brand-youtube', href: '#' },
    { ariaLabel: 'Facebook', icon: 'tabler:brand-facebook', href: '#' },
    { ariaLabel: 'RSS', icon: 'tabler:rss', href: getAsset('/rss.xml') },
  ],
  footNote: `
    Custom Machine Knives · Manufacturer of precision machine knives for industrial converting, packaging and processing lines.
  `,
};
