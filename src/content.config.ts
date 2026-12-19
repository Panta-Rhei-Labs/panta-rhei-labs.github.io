import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const research = defineCollection({
  loader: glob({ base: './src/content/research', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    date: z.coerce.date(),
    section: z.enum(['notes', 'research']).default('notes'),
    category: z.string().min(1),
    author: z.string().min(1).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { research };
