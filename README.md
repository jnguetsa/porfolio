# Portfolio — Junior Noumedem Nguetsa

Portfolio d'élève ingénieur (ING4, Informatique & Systèmes d'Information), orienté backend, bases de données, IA et DevOps.

**En ligne :** https://jnguetsa.github.io/porfolio

## Stack

- **React 19 + TypeScript**, build **Vite**
- **Tailwind CSS v4**
- **GSAP** (ScrollTrigger, SplitText, Flip, DrawSVG) pour le motion design
- **three.js** pour la scène d'architecture 3D interactive (chargée à la demande)
- Bilingue **FR / EN**, thème clair / sombre

## Motion design

Toute la chorégraphie de page est déclarative : les composants posent des attributs `data-gsap`, et `src/components/GsapMotion.tsx` les anime.

| Attribut | Effet |
| --- | --- |
| `hero-line` | Nom découpé en caractères, montée masquée |
| `hero-media` / `hero-img` | Portrait révélé par clip-path, puis parallaxe |
| `hero-copy` | Texte du hero qui dérive et s'estompe en sortie de scroll |
| `hero-metric` / `count` | Chiffres clés en cascade, compteurs |
| `title` | Titres de section ligne par ligne (SplitText) + sur-titre |
| `reveal` | Cartes en cascade (`ScrollTrigger.batch`) |
| `media` / `parallax` | Images révélées puis dérive au scroll |
| `rule` | Filets qui se tracent |
| `progress` | Barre de progression de lecture |

Autres éléments animés :
- **Intro** (`IntroLoader.tsx`) : initiales tracées en DrawSVG, une fois par session, passable au clavier ou au clic.
- **Bandeau des technos** (`MarqueeStrip.tsx`) : boucle GSAP dont la vitesse et le sens suivent la vélocité du scroll.
- **Filtres Projets et Compétences** : transitions Flip.

Accessibilité : avec `prefers-reduced-motion: reduce`, rien ne bouge et tout le contenu est visible immédiatement. Parallaxes et effets magnétiques sont désactivés sur écran tactile.

## Lancer en local

Prérequis : Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run lint       # vérification TypeScript
npm run build      # build de production dans dist/
```

## Formulaire de contact (optionnel)

Sans configuration, le formulaire ouvre le client mail du visiteur. Pour un envoi direct via [Web3Forms](https://web3forms.com), copier `.env.example` en `.env.local` et renseigner `VITE_WEB3FORMS_KEY` (clé publique par conception, à restreindre au domaine dans le tableau de bord Web3Forms).

## Déploiement

GitHub Pages, via `gh-pages` (la base Vite est `/porfolio/`) :

```bash
npm run deploy
```
