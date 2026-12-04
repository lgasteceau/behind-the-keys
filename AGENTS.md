# AGENTS.md — Behind the Keys

## 1. VISION & OBJECTIF DU PROJET
* **Nom du projet :** **Behind the Keys**
* **Concept :** Une application web éducative et interactive dédiée à la compréhension de l'harmonie musicale, des intervalles et de l'improvisation au piano.
* **Références d'inspiration (DA & UX) :**
  * *How It's Wired* : `https://how-its-wired.vercel.app` (structure en chapitres/leçons, barre d'actions en bas d'écran, esthétique maquette technique).
  * *Electronics 101* : `https://vercel.app` (basculement entre vue schématique et vue réelle, retour visuel immédiat lors d'une interaction).
  * *Well-Structured Queries* : `https://well-structured-queries.vercel.app` (clarté typographique et mise en valeur en temps réel des éléments actifs).
  * *Algo Lab* : `https://vercel.app` (découpage pédagogique étape par étape).
  * *System Design* : `https://vercel.app` (diagrammes animés minimalistes).
  * *(Note pour l'agent : Si un dossier `/docs/inspiration/` contenant des captures d'écran est présent dans le dépôt, s'inspirer directement de leur mise en page, de leurs marges et de leur sobriété).*
* **Cible Utilisateur :** Pianistes ayant déjà une pratique instrumentale (notamment classique, sachant lire une partition et jouer) mais n'ayant jamais étudié la théorie musicale, l'harmonie ou l'improvisation.
* **Promesse Pédagogique :** *"Voir la matrice derrière la partition"* — passer de la lecture note à note à la compréhension des blocs harmoniques, des tensions/résolutions et du jeu à l'oreille.

---

## 2. DIRECTION ARTISTIQUE (DA) & DESIGN SYSTEM
Pour toute modification de l’interface, lire [le design system](docs/design-system.md). Il documente les références mesurées, les jetons, la typographie et les états du laboratoire. La direction artistique s’inspire des manuels techniques et du design industriel minimaliste.
* Les couleurs harmoniques identifient les rôles. Le violet (`#7C3AED`) est réservé aux septièmes et aux enrichissements.
* Chaque leçon est résumée en une phrase de deux lignes maximum.

---

## 3. ARCHITECTURE DE L'INTERFACE (LAYOUT)
L'écran principal de chaque leçon est strictement divisé en **3 zones fixes** tenant dans le viewport (`100vh`) sans scroll inutile :

1. **Zone Supérieure (Header & Micro-Concept) :**
   * Navigation discrète (Logo/Titre **Behind the Keys**, Menu des chapitres, Titre du chapitre en cours, Indicateur de progression `1/5`).
   * **Titre de la leçon** + **Phrase d'accroche ultra-courte** (ex: *"Un accord majeur devient mineur en baissant sa tierce d'un demi-ton."*).
2. **Zone Centrale (Le Laboratoire Visuel 2D) :**
   * **Clavier Piano SVG interactif** (2 octaves, de `C3` à `B4`, soit 24 touches) dessiné en SVG pur.
   * **Calque d'annotations géométriques au-dessus du clavier :** Des arcs/courbes SVG relient les touches actives entre elles avec des badges affichant les demi-tons (`+4`, `+3`) et les rôles (`R`, `3M`, `5J`).
   * **Onglets de visualisation (Switchable) :** Permet de basculer la vue centrale entre :
     * `Clavier & Arcs` (Vue géométrique par défaut)
     * `Partition ↔ Rayons X` (Affiche une mini-portée musicale synchronisée qui s'aplatit en blocs d'accords colorés).
3. **Zone Inférieure (Barre de Contrôle Interactive - Signature UX) :**
   * Inspirée de la barre *"Switch on · Trip · Understand"* de *How It's Wired*.
   * Contient les boutons d'action directe liés à la leçon en cours (ex: `[ Majeur (4+3) ]`, `[ Mineur (3+4) ]`, `[ Renversement ]`, `[ Écouter Plaqué ]`, `[ Écouter Arpégé ]`).

---

## 4. STACK TECHNIQUE IMPOSÉE
* **Framework :** Next.js (App Router) + TypeScript strict.
* **Styling :** Tailwind CSS + `lucide-react` pour les icônes minimalistes.
* **Animations :** `framer-motion` (transitions fluides des arcs SVG, déplacement des notes lors des renversements).
* **Moteur Audio :** `tone` (Tone.js) configuré avec un synthétiseur polyphonique chaleureux ou des samples de piano (Salamander Grand Piano léger) pour un déclenchement sans latence au clic ou au clavier.
* **Support Hardware (Bonus important) :** Intégration native de la **Web MIDI API** (`navigator.requestMIDIAccess()`) permettant de détecter un clavier maître USB branché et d'éclairer les touches sur l'écran en temps réel lorsque l'utilisateur joue.
* **Gestion d'état :** `zustand` pour synchroniser l'état musical (notes actives, tonalité, mode d'affichage, lecture audio) entre les composants UI et le SVG.

---

## 5. ARCHITECTURE DES FICHIERS CIBLE
```text
src/
├── app/
│   ├── layout.tsx             # Configuration des polices (Geist Sans + Geist Mono) et métadonnées ("Behind the Keys")
│   └── page.tsx               # Vue principale de l'application (Layout 3 zones)
├── components/
│   ├── Header.tsx             # Navigation chapitres + titre et sous-titre de la leçon
│   ├── PianoKeyboard.tsx      # Clavier 2 octaves en SVG pur + gestion clics/hover + couleurs par rôle
│   ├── IntervalArcs.tsx       # Calque SVG par-dessus le clavier traçant les courbes et demi-tons (+4, +3)
│   ├── ControlBar.tsx         # Barre d'interaction basse (boutons d'action de la leçon + audio)
│   └── LessonDrawer.tsx       # Menu latéral minimaliste listant les chapitres et leçons
├── lib/
│   ├── musicTheory.ts         # Fonctions pures : notes MIDI, calcul d'intervalles, construction d'accords, renversements
│   ├── audioEngine.ts         # Singleton Tone.js : initialisation au premier geste utilisateur, playNote, playChord, playArpeggio
│   └── useMidi.ts             # Hook React écoutant la Web MIDI API (noteOn / noteOff)
├── store/
│   └── useMusicStore.ts       # Store Zustand (leçon active, notes actives, tonalité courante, mode X-Ray)
└── data/
    └── curriculum.ts          # Structure typée de toutes les leçons et leurs états interactifs
```

---

## 6. PROGRAMME PÉDAGOGIQUE (CURRICULUM INITIAL À IMPLÉMENTER)

### Chapitre 1 : La physique du son & Les intervalles
* **1.1 La corde qui vibre (Harmoniques) :** Visualisation d'une corde vibrante montrant qu'une seule note contient naturellement l'octave, la quinte et la tierce.
* **1.2 Tension et détente :** Comparaison interactive entre une seconde mineure (frottement/tension) et une quinte juste (stabilité).

### Chapitre 2 : L'anatomie des accords (Lire par blocs)
* **2.1 La recette 4 + 3 (Majeur vs Mineur) :** Construction visuelle d'une triade. Bouton bascule entre Majeur (`+4` puis `+3` demi-tons) et Mineur (`+3` puis `+4` demi-tons).
* **2.2 L'économie de mouvement (Renversements) :** Visualiser comment passer de `Do Majeur` à `Fa Majeur` sans déplacer toute la main, en gardant les notes communes et en déplaçant les autres au plus près.

### Chapitre 3 : Le moteur de la musique (Cadences & Magnétisme)
* **3.1 Les 3 piliers (`I - IV - V`) :** Jouer et visualiser les 3 accords fondamentaux qui composent 80% des morceaux.
* **3.2 L'aimant du degré V (Tension & Résolution) :** Mettre en évidence le triton dans l'accord de `V7` (ex: `Si` et `Fa` dans `G7`) et montrer visuellement son attraction magnétique vers `Do` et `Mi` (`C`).
* **3.3 Le Prélude en Do majeur de Bach décodé :** Afficher les notes arpégées de Bach, puis activer le bouton `Rayons X` pour aplatir les arpèges en simples accords plaqués colorés.

### Chapitre 4 : Couleurs & Improvisation
* **4.1 La 7ème et la 9ème :** Ajouter une note au-dessus d'une triade classique pour basculer dans une couleur impressionniste (Satie/Debussy) ou jazz.
* **4.2 La cadence II - V - I :** Visualiser le *voice leading* minimaliste de la progression reine du jazz.
* **4.3 Premiers pas en improvisation :** Boucler une grille de 4 accords à la main gauche et éclairer uniquement les notes de la gamme pentatonique / notes cibles à la main droite.

---

## 7. CONSIGNES DE DÉVELOPPEMENT POUR L'AGENT (MVP ÉTAPE 1)
1. **Commencer par un MVP fonctionnel et jouable :** Avant de coder toutes les leçons, implémenter le moteur complet sur la **Leçon 2.1 (La recette 4 + 3)** et la **Leçon 2.2 (Renversements)**.
2. **Qualité du SVG :** Le clavier SVG doit être parfaitement proportionné (les touches noires ne sont pas centrées naïvement entre les blanches, elles respectent le décalage réel d'un piano autour des groupes de 2 et 3). Chaque touche doit être cliquable à la souris et au tactile.
3. **Gestion Audio Web :** Toujours déclencher `await Tone.start()` sur la première interaction utilisateur pour respecter les politiques autoplay des navigateurs.
4. **Code modulaire et typé :** Toute la logique musicale dans `musicTheory.ts` doit être pure et indépendante de l'interface React (utiliser les numéros MIDI `48` = `C3` à `71` = `B4` pour les calculs mathématiques d'intervalles, puis convertir en noms de notes pour l'affichage).

---

## 8. MÉTHODOLOGIE & WORKFLOW (MATT POCOCK SKILLS)
Ce dépôt utilise les conventions **matt-pocock-skills** :
* **Documentation vivante (`docs/agents/`) :** Maintenir à jour `docs/agents/domain.md` (glossaire musical strict : MIDI, demi-tons, triades, renversements, degrés) et `docs/agents/architecture.md` à chaque évolution structurelle.
* **TDD obligatoire sur la logique pure :** Toute fonction ajoutée ou modifiée dans `src/lib/musicTheory.ts` doit être développée en **TDD** (écrire les tests unitaires Vitest/Jest avant l'implémentation et vérifier qu'ils passent).
* **Découpage vertical & autonomie :** Toujours découper le travail en tranches verticales complètes (Logique → Tests → UI → Vérification build) et les exécuter séquentiellement sans s'arrêter tant que le build et les tests ne sont pas au vert.
* **Commits :** Commencer chaque message par un Gitmoji en caractère Unicode, puis suivre Conventional Commits au format `<emoji Unicode> type(scope): description` (scope facultatif). Exemples : `✨ feat(front): ajouter une vue` et `📝 docs: préciser l’installation`.

## Agent skills

### Issue tracker

Les issues sont suivies dans des fichiers Markdown locaux. Voir `docs/agents/issue-tracker.md`.

### Triage labels

Les cinq étiquettes de triage utilisent leurs noms par défaut. Voir `docs/agents/triage-labels.md`.

### Domain docs

Documentation à contexte unique. Voir `docs/agents/domain.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
