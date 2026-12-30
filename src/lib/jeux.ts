import { getCollection, type CollectionEntry } from 'astro:content';

export type Jeu = CollectionEntry<'jeux'>;
export type Capture = CollectionEntry<'captures'>;
export type Prochain = CollectionEntry<'prochains'>;

export interface JeuComplet {
	jeu: Jeu;
	captures: Capture[];
	une: Capture;
}

const parOrdre = (a: { data: { ordre: number } }, b: { data: { ordre: number } }) =>
	a.data.ordre - b.data.ordre;

/** Jeux triés par `ordre`, sans ceux qui n'ont encore aucune capture. */
export async function getJeux(): Promise<JeuComplet[]> {
	const jeux = (await getCollection('jeux')).sort(parOrdre);
	const toutes = (await getCollection('captures')).sort(parOrdre);

	return jeux.flatMap((jeu) => {
		const captures = toutes.filter((capture) => capture.data.jeu.id === jeu.id);
		const une = captures.find((capture) => capture.data.une) ?? captures[0];
		return une ? [{ jeu, captures, une }] : [];
	});
}

export async function getProchains(): Promise<Prochain[]> {
	return (await getCollection('prochains')).sort(parOrdre);
}
