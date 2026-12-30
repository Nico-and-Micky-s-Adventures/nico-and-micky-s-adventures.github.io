const VITESSE_AUTO = 0.28; // panneaux par seconde
const REPOS = 2.2; // secondes d'arrêt sur un panneau avant de repartir
const RAIDEUR = 60;
const FREINAGE = 16;
const ELAN = 0.2; // secondes de vitesse projetées au lâcher
const SEUIL_CLIC = 6; // pixels

interface Glisse {
	pointeur: number;
	x: number;
	depart: number;
	distance: number;
	vitesse: number;
	instant: number;
	panneau: HTMLElement | null;
}

/** `position` et `cible` se comptent en panneaux, sans modulo : l'anneau tourne sans couture. */
export class Anneau extends HTMLElement {
	#scene!: HTMLElement;
	#panneaux: HTMLElement[] = [];
	#fiches: HTMLElement[] = [];
	#annonces!: HTMLElement;
	#calme = matchMedia('(prefers-reduced-motion: reduce)');

	#position = 0;
	#vitesse = 0;
	#cible: number | null = null;
	#repos = REPOS;
	#pause = false;
	#visible = false;
	#lecture = false;
	#aAnnoncer = false;
	#glisse: Glisse | null = null;

	#image = 0;
	#precedent = 0;
	#dessine = 0;
	#jeu = 0;

	connectedCallback() {
		const un = (selecteur: string) => this.querySelector<HTMLElement>(selecteur)!;
		const scene = (this.#scene = un('[data-scene]'));
		const fiches = un('[data-fiches]');
		const commandes = un('[data-commandes]');
		const pause = un('[data-pause]');
		this.#panneaux = [...this.querySelectorAll<HTMLElement>('[data-panneau]')];
		this.#fiches = [...fiches.children] as HTMLElement[];
		this.#annonces = un('[data-annonces]');

		scene.addEventListener('pointerdown', this.#saisir);
		scene.addEventListener('pointermove', this.#glisser);
		scene.addEventListener('pointerup', this.#lacher);
		scene.addEventListener('pointercancel', this.#lacher);

		commandes.addEventListener('click', ({ target }) => {
			const bouton = (target as Element).closest<HTMLElement>('[data-aller]');
			if (bouton) this.#avancer(Number(bouton.dataset.aller));
		});
		pause.addEventListener('click', () => {
			this.#pause = !this.#pause;
			pause.textContent = this.#pause ? 'Relancer' : 'Pause';
			this.#repos = 0;
			if (this.#pause) this.#viser(this.#cible ?? Math.round(this.#position), false);
			this.#animer();
		});

		for (const zone of [scene, commandes]) {
			zone.addEventListener('keydown', (evenement) => {
				if (evenement.ctrlKey || evenement.altKey || evenement.metaKey) return;
				const sens = { ArrowLeft: -1, ArrowRight: 1 }[evenement.key];
				if (!sens) return;
				evenement.preventDefault();
				this.#avancer(sens);
			});
		}

		// La fiche ne doit pas changer pendant qu'on la lit ou qu'on vise son lien.
		const lire = () => {
			this.#lecture = fiches.matches(':hover, :focus-within');
			this.#animer();
		};
		for (const type of ['pointerenter', 'pointerleave', 'focusin']) {
			fiches.addEventListener(type, lire);
		}
		fiches.addEventListener('focusout', () => queueMicrotask(lire));

		this.#calme.addEventListener('change', () => this.#animer());
		new IntersectionObserver(([{ isIntersecting }]) => {
			this.#visible = isIntersecting;
			this.#animer();
		}).observe(scene);
	}

	get #tourneSeul() {
		return this.#visible && !this.#pause && !this.#lecture && !this.#calme.matches;
	}

	#avancer(crans: number) {
		this.#viser(Math.round(this.#cible ?? this.#position) + crans);
	}

	#viser(cible: number, annoncer = true) {
		this.#cible = cible;
		this.#aAnnoncer ||= annoncer;
		this.#animer();
	}

	/** La boucle ne tourne que s'il reste quelque chose à animer. */
	#animer() {
		if (this.#image || this.#glisse || (this.#cible === null && !this.#tourneSeul)) return;
		this.#precedent = performance.now();
		this.#image = requestAnimationFrame(this.#boucle);
	}

	#boucle = (instant: number) => {
		this.#image = 0;
		const dt = Math.min(0.05, Math.max(0, (instant - this.#precedent) / 1000));
		if (this.#cible !== null) this.#rejoindre(this.#cible, dt);
		else if (this.#tourneSeul) {
			if (this.#repos > 0) this.#repos -= dt;
			else this.#position += VITESSE_AUTO * dt;
		}
		this.#dessiner();
		this.#animer();
		this.#precedent = instant;
	};

	#rejoindre(cible: number, dt: number) {
		this.#vitesse += ((cible - this.#position) * RAIDEUR - this.#vitesse * FREINAGE) * dt;
		this.#position += this.#vitesse * dt;
		const arrive = Math.abs(cible - this.#position) < 0.002 && Math.abs(this.#vitesse) < 0.02;
		if (!arrive && !this.#calme.matches) return;

		this.#position = cible;
		this.#vitesse = 0;
		this.#cible = null;
		this.#repos = REPOS;
		if (this.#aAnnoncer) {
			this.#aAnnoncer = false;
			this.#annonces.textContent = this.#devant.dataset.annonce ?? '';
		}
	}

	get #devant() {
		const total = this.#panneaux.length;
		return this.#panneaux[((Math.round(this.#position) % total) + total) % total];
	}

	#dessiner() {
		if (this.#position === this.#dessine) return;
		this.#dessine = this.#position;

		const total = this.#panneaux.length;
		this.#panneaux.forEach(({ style }, i) => {
			style.setProperty('--angle', `${(((i - this.#position) * 360) / total).toFixed(3)}deg`);
		});

		const jeu = Number(this.#devant.dataset.jeu);
		if (jeu === this.#jeu) return;
		this.#fiches[this.#jeu].removeAttribute('data-active');
		this.#fiches[jeu].setAttribute('data-active', '');
		this.#jeu = jeu;
	}

	#saisir = (evenement: PointerEvent) => {
		if (this.#glisse || evenement.button !== 0) return;
		cancelAnimationFrame(this.#image);
		this.#image = 0;
		this.#cible = null;
		this.#vitesse = 0;
		this.#glisse = {
			pointeur: evenement.pointerId,
			x: evenement.clientX,
			depart: this.#position,
			distance: 0,
			vitesse: 0,
			instant: evenement.timeStamp,
			panneau: (evenement.target as Element).closest<HTMLElement>('[data-panneau]'),
		};
		this.#scene.setPointerCapture(evenement.pointerId);
		this.#scene.dataset.saisi = '';
	};

	#glisser = (evenement: PointerEvent) => {
		const glisse = this.#glisse;
		if (evenement.pointerId !== glisse?.pointeur) return;
		const dx = evenement.clientX - glisse.x;
		const position = glisse.depart - dx / Math.max(180, this.#scene.clientWidth * 0.26);
		const dt = (evenement.timeStamp - glisse.instant) / 1000;
		if (dt > 0) {
			glisse.vitesse = 0.6 * ((position - this.#position) / dt) + 0.4 * glisse.vitesse;
			glisse.instant = evenement.timeStamp;
		}
		glisse.distance = Math.max(glisse.distance, Math.abs(dx));
		this.#position = position;
		this.#dessiner();
	};

	#lacher = (evenement: PointerEvent) => {
		const glisse = this.#glisse;
		if (evenement.pointerId !== glisse?.pointeur) return;
		this.#glisse = null;
		delete this.#scene.dataset.saisi;

		if (evenement.type === 'pointerup' && glisse.distance < SEUIL_CLIC && glisse.panneau) {
			const total = this.#panneaux.length;
			const ecart = this.#panneaux.indexOf(glisse.panneau) - this.#position;
			this.#viser(Math.round(this.#position + ecart - total * Math.round(ecart / total)));
			return;
		}
		// Un doigt immobile avant de lâcher ne lance pas l'anneau.
		if (evenement.timeStamp - glisse.instant < 80) this.#vitesse = glisse.vitesse;
		this.#viser(Math.round(this.#position + this.#vitesse * ELAN), glisse.distance >= SEUIL_CLIC);
	};
}
