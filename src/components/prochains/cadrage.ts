import type { ImageMetadata } from 'astro';

/** Un logo, très allongé, tient entier dans le cadre 16/9 ; une capture le remplit. */
export function cadrage({ width, height }: ImageMetadata): string {
	return width / height > 2
		? 'object-contain bg-[#070b0c] outline outline-trait -outline-offset-1'
		: 'object-cover';
}
