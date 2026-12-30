// @ts-check
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://nico-and-micky-s-adventures.github.io',
	output: 'static',
	vite: { plugins: [tailwindcss()] },
});
