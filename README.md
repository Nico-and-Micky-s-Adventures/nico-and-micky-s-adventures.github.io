# Nico & Micky's Adventures

Le site de Nico et Micky : les jeux qu'ils explorent à deux, les captures qu'ils en rapportent et les histoires qui vont avec. Site statique généré avec [Astro](https://astro.build) et [Tailwind CSS](https://tailwindcss.com).

## Commandes

Node.js 22.12 ou plus récent est requis.

```sh
npm install      # installer les dépendances
npm run dev      # serveur de développement sur http://localhost:4321
npm run build    # générer le site dans dist/
```

Sur NixOS, Node n'est pas installé globalement. Préfixez les commandes avec un shell Nix :

```sh
nix shell nixpkgs#nodejs_22 -c npm run dev
```

## Structure

```text
src/
├── assets/jeux/<jeu>/     images des captures (jpg, png)
├── components/            Header, Footer, Photo
├── content/
│   ├── jeux/              un fichier .md par jeu
│   ├── captures/          un fichier .md par capture
│   └── prochains/         un fichier .md par prochain jeu
├── content.config.ts      schéma des collections (champs obligatoires)
├── layouts/Layout.astro   gabarit commun (balises, polices, pied de page)
├── lib/jeux.ts            lecture des jeux et de leurs captures
├── pages/                 une page par fichier (/, /jeux/, /a-propos/, 404)
└── styles/global.css      couleurs, typographie et utilitaires Tailwind
public/                    fichiers servis tels quels (favicon)
```

## Ajouter du contenu

Les champs de chaque fichier sont vérifiés au build par `src/content.config.ts`. Un champ manquant fait échouer le build.

### Un jeu

Créer `src/content/jeux/<identifiant>.md` (l'identifiant est le nom du fichier, sans `.md`) :

```md
---
titre: "Astroneer"
ordre: 1
accroche: "Explorer une planète et construire sa base."
studio: "System Era Softworks"
sortie: "2016"
---
```

`ordre` détermine la position dans la liste (le plus petit d'abord). Un jeu sans capture n'apparaît pas encore sur le site.

### Une capture

Déposer l'image dans `src/assets/jeux/<jeu>/`, puis créer `src/content/captures/<jeu>-01.md` :

```md
---
jeu: astroneer
titre: "Première sortie sur la planète"
image: "../../assets/jeux/astroneer/capture-01.jpg"
alt: "Un astronaute devant une base posée sur une colline rousse."
ordre: 1
une: true
---
```

- `jeu` est l'identifiant du fichier du jeu (ici `astroneer`).
- `image` est le chemin depuis le fichier `.md`.
- `alt` décrit l'image pour les lecteurs d'écran.
- `une: true` désigne la capture mise en avant sur la page du jeu. Sans elle, la première capture (par `ordre`) est utilisée.

### Un prochain jeu

Créer `src/content/prochains/<identifiant>.md`, avec au moins une image :

```md
---
titre: "Un jeu à venir"
ordre: 1
accroche: "Une phrase qui donne envie."
studio: "Nom du studio"
sortie: "Printemps 2027"
lien: "https://example.com/jeu"
credit: "Image : Nom du studio"
images:
  - src: "../../assets/prochains/un-jeu-a-venir/visuel-01.jpg"
    alt: "Description de l'image."
---
```

`lien` doit être une adresse complète (`https://...`).

### Images

Les images sont optimisées automatiquement au build (formats AVIF, WebP et JPG, tailles adaptées). Il suffit de déposer les fichiers originaux dans `src/assets/`.

## Déploiement

Le site est publié sur GitHub Pages. Chaque push sur la branche `main` lance le build et met le site à jour.
