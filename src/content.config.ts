import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { PatchSchema } from './schemas/patch';

const patches = defineCollection({
  loader: glob({ pattern: '*.json', base: './content/patches' }),
  schema: PatchSchema,
});

export const collections = { patches };
