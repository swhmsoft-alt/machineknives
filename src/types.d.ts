import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import type { HTMLAttributes, ImageMetadata } from 'astro/types';
import type { MarkdownHeading } from 'astro';

export interface Post {
  /** Unique ID identifying the post. */
  id: string;
  /** URL-friendly slug derived from the post name. */
  slug: string;
  /** Fully resolved permalink, computed from the configured pattern. */
  permalink: string;

  publishDate: Date;
  updateDate?: Date;

  title: string;
  /** Optional summary of post content. */
  excerpt?: string;
  image?: ImageMetadata | string;

  category?: Taxonomy;
  tags?: Taxonomy[];
  author?: string;

  metadata?: MetaData;

  draft?: boolean;

  /** Rendered Astro component factory for the post body. */
  Content?: AstroComponentFactory;

  /** Estimated reading time in minutes. */
  readingTime?: number;

  /**
   * Markdown headings (h2-h3) extracted by Astro's content layer. Powers
   * the article TOC sidebar on /blog/<category>/<slug>/. Empty array when
   * the post has no qualifying headings (callers should treat that as
   * "no TOC").
   */
  headings?: MarkdownHeading[];
}

export interface Taxonomy {
  slug: string;
  title: string;
}

export interface MetaData {
  title?: string;
  ignoreTitleTemplate?: boolean;

  canonical?: string;

  robots?: MetaDataRobots;

  description?: string;

  openGraph?: MetaDataOpenGraph;
  twitter?: MetaDataTwitter;

  /**
   * ISO 8601 datetime when the page content was last substantially updated.
   * Rendered as Open Graph `article:modified_time` (and consumed by Google
   * as a content-freshness signal). Optional — pages without it simply
   * omit the meta tag. See ai-seo-SKILL §"Freshness signals".
   */
  dateModified?: string;
  /**
   * ISO 8601 datetime when the page content was originally published.
   * Rendered as Open Graph `article:published_time`. Optional.
   */
  datePublished?: string;
}

export interface MetaDataRobots {
  index?: boolean;
  follow?: boolean;
}

export interface MetaDataImage {
  url: string;
  width?: number;
  height?: number;
}

export interface MetaDataOpenGraph {
  url?: string;
  siteName?: string;
  images?: Array<MetaDataImage>;
  locale?: string;
  type?: string;
}

export interface MetaDataTwitter {
  handle?: string;
  site?: string;
  cardType?: string;
}

export interface Image {
  src: string;
  alt?: string;
}

export interface Widget {
  id?: string;
  isDark?: boolean;
  bg?: string;
  classes?: Record<string, string | Record<string, string>>;
}

export interface Headline {
  title?: string;
  subtitle?: string;
  tagline?: string;
  classes?: Record<string, string>;
}

interface TeamMember {
  name?: string;
  job?: string;
  image?: Image;
  socials?: Array<Social>;
  description?: string;
  classes?: Record<string, string>;
}

interface Social {
  icon?: string;
  href?: string;
}

export interface Stat {
  amount?: number | string;
  title?: string;
  icon?: string;
}

export interface Item {
  title?: string;
  /**
   * Optional ordinal marker (e.g. "01") rendered as a spec-plate index
   * above the item title. Used where a list of rules reads better as a
   * numbered plate than as a set of equal headings.
   */
  number?: string;
  description?: string;
  icon?: string;
  classes?: Record<string, string>;
  callToAction?: CallToAction;
  image?: Image;
}

export interface Price {
  title?: string;
  subtitle?: string;
  description?: string;
  price?: number | string;
  period?: string;
  items?: Array<Item>;
  callToAction?: CallToAction;
  hasRibbon?: boolean;
  ribbonTitle?: string;
}

export interface Testimonial {
  title?: string;
  testimonial?: string;
  name?: string;
  job?: string;
  image?: string | unknown;
}

export interface Input {
  type: HTMLInputTypeAttribute;
  name: string;
  label?: string;
  autocomplete?: string;
  placeholder?: string;
  /** Render the native `required` attribute (browser-side validation). */
  required?: boolean;
}

export interface Textarea {
  label?: string;
  name?: string;
  placeholder?: string;
  rows?: number;
  /** Render the native `required` attribute (browser-side validation). */
  required?: boolean;
  /** Pre-filled content (e.g. the enquiry-context prefix). */
  value?: string;
}

/**
 * Optional file attachment field (FormSubmit). The total payload of all
 * selected files must stay under `maxTotalMb` (FormSubmit hard limit: 10 MB).
 */
export interface FileUpload {
  /** Field name submitted with the form (e.g. `attachment`). */
  name: string;
  label?: string;
  /** `accept` attribute, e.g. `image/*,.pdf,.dwg`. */
  accept?: string;
  /** Allow selecting more than one file. */
  multiple?: boolean;
  /** Total size budget in MB across all selected files. Defaults to 10. */
  maxTotalMb?: number;
  /** Helper text rendered under the input. */
  help?: string;
}

/**
 * FormSubmit (https://formsubmit.co) endpoint configuration. The inquiry form
 * posts directly to the provider, so these values replace the old
 * `POST /api/inquiry` → D1 pipeline.
 */
export interface FormSubmitOptions {
  /** Form endpoint. Defaults to the company mailbox on formsubmit.co. */
  action?: string;
  /** Email subject line for every submission. */
  subject?: string;
  /** Absolute URL of the thank-you page (must be a full URL, not a path). */
  next?: string;
  /** Canonical page URL reported back to FormSubmit. */
  url?: string;
  /** Set to false to disable the reCAPTCHA interstitial. */
  captcha?: boolean;
}

export interface Disclaimer {
  label?: string;
}

// COMPONENTS
export interface CallToAction extends Omit<HTMLAttributes<'a'>, 'slot'> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'link';
  text?: string;
  icon?: string;
  classes?: Record<string, string>;
  type?: 'button' | 'submit' | 'reset';
}

export interface Collapse {
  iconUp?: string;
  iconDown?: string;
  items?: Array<Item>;
  columns?: number;
  classes?: Record<string, string>;
}

export interface HiddenInput {
  /** Field name submitted with the form (e.g. `intent`). */
  name: string;
  /** Field id attribute; defaults to `name` when omitted. */
  id?: string;
  /** Initial value. */
  value: string;
}

export interface Form {
  inputs?: Array<Input>;
  /**
   * Hidden fields submitted with the form. Additive only — existing visible
   * field names and their order are a hard contract and must not change.
   */
  hiddenInputs?: Array<HiddenInput>;
  textarea?: Textarea;
  /** Optional attachment field (FormSubmit, 10 MB total limit). */
  file?: FileUpload;
  /** FormSubmit endpoint configuration. */
  formSubmit?: FormSubmitOptions;
  disclaimer?: Disclaimer;
  button?: string;
  description?: string;
}

// WIDGETS
export interface Hero extends Omit<Headline, 'classes'>, Omit<Widget, 'isDark' | 'classes'> {
  content?: string;
  actions?: string | CallToAction[];
  image?: string | unknown;
  /**
   * Optional engineering spec strip rendered below the main grid.
   * Each entry: { label, value } — e.g. tolerance, lead time, certification.
   */
  specs?: Array<{ label: string; value: string }>;
}

export interface Team extends Omit<Headline, 'classes'>, Widget {
  team?: Array<TeamMember>;
}

export interface Stats extends Omit<Headline, 'classes'>, Widget {
  stats?: Array<Stat>;
  /**
   * "default" — centred loose column of values with hairline separators.
   * "spec-grid" — engineering spec nameplate: 1px ruled grid of cells,
   * left-aligned, numbered 01 / 02 / 03, single-line values.
   */
  variant?: 'default' | 'spec-grid';
}

export interface Pricing extends Omit<Headline, 'classes'>, Widget {
  prices?: Array<Price>;
}

export interface Testimonials extends Omit<Headline, 'classes'>, Widget {
  testimonials?: Array<Testimonial>;
  callToAction?: CallToAction;
}

export interface Brands extends Omit<Headline, 'classes'>, Widget {
  icons?: Array<string>;
  images?: Array<Image>;
}

export interface Features extends Omit<Headline, 'classes'>, Widget {
  image?: string | unknown;
  items?: Array<Item>;
  columns?: number;
  defaultIcon?: string;
  isBeforeContent?: boolean;
  isAfterContent?: boolean;
  /**
   * "records" — render the card grid as a semantic <ul>/<li> list with a
   * numbered marker above every title and a uniform title height, and crop
   * the section picture to a wide banner strip.
   */
  recordCards?: boolean;
}

export interface Faqs extends Omit<Headline, 'classes'>, Widget {
  items?: Array<Item>;
  columns?: number;
}

export interface Steps extends Omit<Headline, 'classes'>, Widget {
  items?: Array<Item>;
  callToAction?: string | CallToAction;
  image?: string | Image;
  isReversed?: boolean;
  defaultIcon?: string;
}

export interface Content extends Omit<Headline, 'classes'>, Widget {
  content?: string;
  image?: string | unknown;
  items?: Array<Item>;
  columns?: number;
  isReversed?: boolean;
  isAfterContent?: boolean;
  callToAction?: CallToAction;
}

export interface Contact extends Omit<Headline, 'classes'>, Form, Widget {}
