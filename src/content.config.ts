import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const contentCollection = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    order: z.number().optional(),
  }),
});

export const collections = {
  'content': contentCollection,
};
