import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { categories } from './i18n';

const diario = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/diario' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tipo: z.enum(categories),
    lang: z.enum(['it', 'en']).default('it'),
    // Campi opzionali per libri, dischi, film, serie
    opera: z.string().optional(),   // titolo dell'opera recensita
    autore: z.string().optional(),  // autore, artista o regista
    voto: z.number().min(1).max(5).optional(),
    link: z.string().url().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { diario };
