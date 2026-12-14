# 🍩 Simpsons Generator — Frontend

Interface Next.js du générateur d'images (Simpsons, South Park, Naruto) : texte-vers-image,
img2img, structure (ControlNet Canny) et inpainting, avec galerie, caméra et
éditeur de masque. On choisit d'abord l'anime : la page prend sa couleur d'accent, sa police
(Patrick Hand pour South Park, Permanent Marker pour Naruto, via `next/font`), ses formes et son fond SVG ;
les « Idées rapides » changent aussi.

C'est le frontend de [`simpsons-generator`](https://github.com/bagus-full-stack/simpsons-generator)
(API FastAPI + Stable Diffusion) — un dépôt Git séparé, à cloner à côté de
celui-ci. Voir son README pour lancer l'API.

## Stack

- **Next.js 16** (App Router)
- **Tailwind CSS**
- **Lucide React** (icônes)
- Canvas API + Pointer Events (éditeur de masque, souris et tactile), MediaDevices API (caméra)

## Démarrage

```bash
npm install
copy .env.local.example .env.local   # (Mac/Linux : cp .env.local.example .env.local)
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). L'API doit tourner en
parallèle (par défaut sur `http://localhost:8000`, voir le dépôt backend).

### Variables d'environnement

| Variable | Description | Défaut |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | URL de base de l'API backend | `http://localhost:8000` |
| `NEXT_PUBLIC_API_KEY` | Clé API (header `X-API-Key`), si l'API en exige une. Visible par tout visiteur (variable `NEXT_PUBLIC_`) | *(vide)* |

## Fonctionnement

L'API ne renvoie plus l'image directement dans la réponse HTTP : chaque
génération dépose un job et répond tout de suite avec son `id` et son statut.
Le client interroge ensuite `GET /jobs/{id}` jusqu'à ce qu'il passe à
`done`/`failed`/`rejected` — voir `app/lib/api.ts` (fonction `pollJob`), qui
centralise tous les appels réseau.

- Limites : description de 300 caractères (le modèle n'en lit qu'environ 77 tokens), image de 8 Mo (sinon le serveur refuse).
- Le client attend le résultat jusqu'à 15 minutes : un job peut patienter derrière d'autres (le serveur n'en traite qu'un à la fois) et une génération dure plusieurs minutes sur un serveur CPU. Un chronomètre s'affiche pendant l'attente ; le job en cours est repris si l'onglet est rechargé.
- « Mes créations » ne montre que les images de ce navigateur : un identifiant secret (`simpsons.clientId`, dans `localStorage`) est envoyé à l'API dans l'en-tête `X-Client-Id`. Le bouton « Copier mon lien d'accès » donne un lien `?code=…` qui reprend cet identifiant sur un autre appareil. Pas de suppression (l'API n'expose pas de `DELETE`).
- Les suggestions sont en anglais : le modèle est entraîné sur des prompts anglais.
- Le style choisi part dans le champ `style` de chaque requête. Chaque carte de la galerie affiche son style, et les téléchargements s'appellent `<style>-<prompt>.png`.
- « Arrêter d'attendre » interrompt le suivi du job (le serveur le termine quand même : l'image arrive dans la galerie au rechargement). Les flèches du clavier changent de style dans le sélecteur.
- Si l'API ne répond pas (redémarrage, surcharge), la galerie affiche une erreur au lieu de « Aucune image » et réessaie toute seule toutes les 10 s ; un bouton « Réessayer maintenant » force un nouvel essai.
- Thème : `app/globals.css` définit une palette (`--a100…--a500`), des rayons, une police et un fond par `data-style` posé sur `<main>`. Le build télécharge les polices Google Fonts.

## Structure

```plaintext
app/
├── page.tsx        # Interface (4 modes, galerie paginée, caméra, éditeur de masque)
├── lib/api.ts       # Client API : soumission de job, polling, téléchargement
├── layout.tsx
└── globals.css
```

## Docker / Coolify

Le `Dockerfile` (3 étapes, `node:22-alpine`, sortie Next.js `standalone`, utilisateur non-root, image ≈ 300 Mo) sert l'app sur le port 3000. `NEXT_PUBLIC_*` est figé au **build** : sur Coolify, définir `NEXT_PUBLIC_API_URL` (et `NEXT_PUBLIC_API_KEY`) comme variables de build, puis redéployer pour les changer.

```bash
docker build --build-arg NEXT_PUBLIC_API_URL=http://localhost:8000 -t simpson-front .
docker run -p 3000:3000 simpson-front
```

Un push sur `master` redéploie l'app via un webhook GitHub (build pack Dockerfile).

## Scripts

```bash
npm run dev      # serveur de dev
npm run build    # build de production
npm run start    # sert le build de production
npm run lint     # ESLint
```

## Licence

Projet réalisé à des fins éducatives. Style Simpsons : fan art, usage non
commercial recommandé.
