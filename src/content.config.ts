import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const jeux = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/jeux' }),
	schema: z.object({
		titre: z.string(),
		ordre: z.number(),
		accroche: z.string(),
		studio: z.string(),
		sortie: z.string(),
	}),
});

const captures = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/captures' }),
	schema: ({ image }) =>
		z.object({
			jeu: reference('jeux'),
			titre: z.string(),
			image: image(),
			alt: z.string(),
			ordre: z.number(),
			une: z.boolean().default(false),
		}),
});

const prochains = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/prochains' }),
	schema: ({ image }) =>
		z.object({
			titre: z.string(),
			ordre: z.number(),
			accroche: z.string(),
			studio: z.string(),
			sortie: z.string(),
			lien: z.url(),
			credit: z.string(),
			images: z.array(z.object({ src: image(), alt: z.string() })).min(1),
		}),
});

export const collections = { jeux, captures, prochains };
