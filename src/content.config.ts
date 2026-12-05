import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const metadataDefinition = () =>
  z
    .object({
      title: z.string().optional(),
      ignoreTitleTemplate: z.boolean().optional(),

      canonical: z.url().optional(),

      robots: z
        .object({
          index: z.boolean().optional(),
          follow: z.boolean().optional(),
        })
        .optional(),

      description: z.string().optional(),

      openGraph: z
        .object({
          url: z.string().optional(),
          siteName: z.string().optional(),
          images: z
            .array(
              z.object({
                url: z.string(),
                width: z.number().optional(),
                height: z.number().optional(),
              })
            )
            .optional(),
          locale: z.string().optional(),
          type: z.string().optional(),
        })
        .optional(),

      twitter: z
        .object({
          handle: z.string().optional(),
          site: z.string().optional(),
          cardType: z.string().optional(),
        })
        .optional(),
    })
    .optional();

const postCollection = defineCollection({
  loader: glob({ pattern: ['*.md', '*.mdx'], base: 'src/data/post' }),
  schema: z.object({
    publishDate: z.date().optional(),
    updateDate: z.date().optional(),
    draft: z.boolean().optional(),

    title: z.string().min(8).max(60), // hard cap on raw title; brand suffix brings full to ~30-60
    excerpt: z
      .string()
      .min(80, 'excerpt too short (< 80 chars)')
      .max(160, 'excerpt too long (Google truncates > 160 chars)'),
    image: z
      .string()
      .regex(/^\/images\/og\/[a-z0-9-]+\.(png|webp)$/, 'image must point at /images/og/<slug>.{png,webp}'),

    category: z.string().optional(),
    tags: z.array(z.string()).optional(),
    author: z.string().optional(),

    /**
     * Content layout family. Drives both template styling and JSON-LD
     * emissions downstream:
     *  - `article`    (default) — standard blog post. Topics 1–5.
     *  - `glossary`   — short reference entries (Materials Encyclopedia,
     *                   Industry Glossary). Emits `DefinedTerm` schema.
     *  - `comparison` — single-page table / matrix (Coatings Comparison,
     *                   Material Grade Converter). Emits `Table` schema.
     */
    type: z.enum(['article', 'glossary', 'comparison']).default('article'),
    /** Optional sub-key for `glossary` (e.g. `material`, `term`). */
    entityType: z.string().optional(),
    /** Optional sub-key for `comparison` (e.g. `coating`, `material-grade`). */
    comparisonType: z.string().optional(),

    metadata: metadataDefinition(),
  }),
});

const productCollection = defineCollection({
  loader: glob({ pattern: ['*.md', '*.mdx'], base: 'src/data/product' }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string().optional(),

    category: z.enum(['circular', 'straight', 'serrated', 'shear', 'granulator', 'custom']),
    /**
     * Optional subcategory path under the top-level `category`, up to three
     * levels deep. Used to build nested URLs like
     * /products/{category}/{sub1}/{sub2}/{sub3}/{productId}/.
     */
    subcategories: z.array(z.string()).max(3).optional(),
    bladeMaterial: z.string().optional(),
    hardness: z.string().optional(),
    /**
     * Optional surface coating (e.g. TiN, TiCN, CrN, DLC, Uncoated).
     * Falls back to a default string in the product page hero when
     * omitted, so existing product files do not need to be updated.
     */
    coating: z.string().optional(),
    applications: z.array(z.string()).optional(),
    /**
     * OEM 机型 / 原厂料号平替引用。用于分类页 SKU 卡片的
     * "OEM Ref" 一行，例如 "Kampf / Atlas slitter-rewinder"。
     * 只登记机型系列名，不臆造原厂 Part Number。
     */
    oemRef: z.string().optional(),
    /** 主应用一句话，卡片上以 "Application" 一行展示。 */
    applicationNote: z.string().optional(),
    /**
     * 交期档位（计划区间），不表示现货库存。
     * 展示层统一渲染为「交期以报价确认」，实际交期在报价单中确认。
     */
    availability: z.enum(['2-3 Weeks', '4-6 Weeks', 'Made to Order']).optional(),
    /** 交期补充说明（自由文本），缺省时由 availability 推导。 */
    leadTime: z.string().optional(),

    image: z.string().nullable().optional(),
    draft: z.boolean().optional(),

    metadata: metadataDefinition(),
  }),
});

export const collections = {
  post: postCollection,
  product: productCollection,
};
