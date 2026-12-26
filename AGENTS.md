# AGENTS.md — Behind the Keys

## Tests selon le risque

Suivre `sourceae-lab/QUALITE.md#quatre-niveaux-de-tests` si disponible. N1 exploration 15–30 s (preuve minimale), N2 itération 30–90 s (parcours touchés), N3 intégration 2–4 min (régressions étendues), N4 publication (couverture complète applicable, sans plafond). Budgets locaux indicatifs. Préserver les contrôles obligatoires et la CI.

Montrer tôt le résultat. Réutiliser les preuves valides à contexte inchangé. Après correction, rejouer le cas et ses dépendances. Signaler niveau, résultats, reports et durée des tests séparée du temps total. Cibler la logique musicale et les gestes touchés. Maintenir le TDD obligatoire sur la théorie musicale.

## Référentiel commun facultatif

Lire le [README local](README.md) et les consignes du dossier concerné. Les commandes et conventions de ce dépôt priment. Si une copie autorisée de `sourceae-lab` est disponible, consulter en lecture seule `README.md#référentiel-interne` sur sa branche `main` pour les principes, le processus, la qualité, les modèles et la conservation. Depuis un worktree, utiliser la copie connue sans supposer de dossier voisin. Sans accès, poursuivre avec les documents locaux, sans clonage ni transfert de données.

- Préserver les travaux en cours, les sources et les crédits. Vérifier les parcours touchés et consigner résultats, décisions et limites. Garder les captures représentatives, sans vidéo ni série intermédiaire par défaut.
- Tests navigateur sans fenêtre avec profils de test isolés uniquement. Distinguer simulation et appareil réel. Signaler le matériel indisponible sans en faire un blocage.
- Imports et synchronisations Timeline suspendus. Préserver les catalogues privés et les prises existantes. Obtenir un accord explicite avant envoi distant, publication, déploiement, dépense ou opération irréversible.

## 1. VISION & OBJECTIF DU PROJET
* **Nom du projet :** **Behind the Keys**
* **Concept :** Une application web éducative et interactive dédiée à la compréhension de l'harmonie musicale, des intervalles et de l'improvisation au piano.
* **Références d'inspiration (DA & UX) :**
  * *How It's Wired* : `https://how-its-wired.vercel.app` (structure en chapitres/leçons, barre d'actions en bas d'écran, esthétique maquette technique).
  * *Electronics 101* : `https://electronics-101-six.vercel.app` (basculement entre vue schématique et vue réelle, retour visuel immédiat lors d'une interaction).
  * *Well-Structured Queries* : `https://well-structured-queries.vercel.app` (clarté typographique et mise en valeur en temps réel des éléments actifs).
  * *Algo Lab* : `https://byte-sized-algorithms.vercel.app` (découpage pédagogique étape par étape).
  * *System Design* : `https://designed-to-scale.vercel.app` (diagrammes animés minimalistes).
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

## 6. PROGRAMME PÉDAGOGIQUE ACTUEL

Le cours compte quatre chapitres et dix leçons. Consulter [le curriculum](src/data/curriculum.ts) pour modifier les exemples, les explications ou les défis.

### Chapitre 1 — Les briques du son

* **1.1 Le demi-ton et le ton** mesure les écarts entre touches voisines.
* **1.2 La gamme majeure** construit une gamme à partir de sa formule en demi-tons.
* **1.3 Les intervalles fondamentaux** compare les deux tierces et la quinte juste.

### Chapitre 2 — L’anatomie des accords

* **2.1 La recette 4 + 3** transforme une triade majeure en triade mineure en abaissant sa tierce.
* **2.2 L’économie de mouvement** compare Do majeur et les renversements de Fa majeur.

### Chapitre 3 — Le moteur de la musique

* **3.1 Les 3 piliers** fait entendre les degrés I, IV et V et la résolution V → I.
* **3.2 Le Prélude en Do majeur de Bach décodé** rassemble en accords, avec Rayons X, les arpèges des quatre premières mesures.

### Chapitre 4 — Couleurs & Improvisation

* **4.1 La couleur des septièmes** compare Do maj7 et Do 7.
* **4.2 La cadence II – V – I** suit les notes communes dans Dm7 → G7 → Cmaj7.
* **4.3 Premier terrain d’improvisation** combine la pentatonique majeure de Do et une boucle de quatre accords.

L’**Analyse en direct** est un mode libre. Elle reconnaît les intervalles et les accords joués, permet d’enregistrer une progression et estime sa tonalité.

---

## 7. CONSIGNES DE DÉVELOPPEMENT

1. **Cours et Analyse en direct.** Réutiliser le clavier, la portée, les commandes et le moteur audio. Vérifier les deux modes après chaque changement d’un composant partagé.
2. **Clavier SVG.** Conserver Do3–Si4 (MIDI 48–71) et le décalage des touches noires dans les groupes de deux et trois. Garder les touches jouables à la souris, au tactile et au clavier, et vérifier le suivi des notes Web MIDI.
3. **Audio et logique musicale.** Démarrer Tone.js au premier geste avec `await Tone.start()`. Garder les calculs de `musicTheory.ts` purs et indépendants de React. Convertir les numéros MIDI en noms de notes à l’affichage.
4. **PWA.** Préserver l’installation en mode autonome et la mise en cache de l’application et du Salamander Grand Piano. Pour une modification du manifeste, du cache ou des échantillons, suivre [l’architecture PWA](docs/agents/architecture.md#installation-et-fonctionnement-hors-ligne), puis vérifier le démarrage hors ligne après un premier chargement en ligne sur un build de production.

---

## 8. MÉTHODOLOGIE & WORKFLOW (MATT POCOCK SKILLS)
Ce dépôt utilise les conventions **matt-pocock-skills** :
* **Documentation vivante (`docs/agents/`) :** Maintenir à jour `docs/agents/domain.md` (glossaire musical strict : MIDI, demi-tons, triades, renversements, degrés) et `docs/agents/architecture.md` à chaque évolution structurelle.
* **TDD obligatoire sur la logique pure :** Toute fonction ajoutée ou modifiée dans `src/lib/musicTheory.ts` doit être développée en **TDD** (écrire les tests unitaires Vitest/Jest avant l'implémentation et vérifier qu'ils passent).
* **Découpage vertical & autonomie :** Toujours découper le travail en tranches verticales complètes (Logique → Tests → UI → Vérification build) et les exécuter séquentiellement sans s'arrêter tant que le build et les tests ne sont pas au vert.
* **Commits :** Rédiger tous les messages de commit en anglais. Commencer par un Gitmoji Unicode obligatoire et suivre le format Conventional Commits `<emoji> type(scope): English description`. Le scope est facultatif. Par exemple, `✨ feat(lessons): add chord inversion view` ou `📝 docs: clarify installation`.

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
