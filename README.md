# Behind the Keys

Un laboratoire interactif pour voir et entendre l’harmonie au piano. Conçu pour les pianistes qui savent déjà jouer et souhaitent comprendre ce qui relie les notes d’une partition, il mêle démonstrations visuelles, écoute et défis à jouer.

## Explorer l’harmonie

- **10 leçons interactives** pour découvrir les intervalles, construire des accords, rapprocher leurs voix, entendre les cadences et improviser sur une boucle.
- **Un clavier SVG de deux octaves**, de Do3 à Si4, avec des arcs qui mesurent les intervalles en demi-tons et des couleurs qui indiquent les rôles dans l’accord.
- **Le mode Rayons X** pour repérer les rôles des notes sur la portée et voir les arpèges du Prélude en do majeur de Bach regroupés en accords.
- **L’Analyse en direct** pour identifier les intervalles et les accords joués, enregistrer une progression et obtenir une estimation de sa tonalité.
- **Le son du Salamander Grand Piano**, joué avec Tone.js. Les échantillons se chargent au premier geste dans le navigateur.

Joue à la souris, au tactile, sur un clavier d’ordinateur **AZERTY ou QWERTY**, ou avec un clavier MIDI USB dans un navigateur compatible **Web MIDI**. Les réglages de l’application donnent accès au guide des touches et à la connexion MIDI.

## Lancer le projet

Installe Node.js 22.12 ou une version LTS plus récente, puis exécute ces commandes à la racine du dépôt.

```sh
npm install
npm run dev
```

Ouvre [le laboratoire sur localhost](http://localhost:3000). Commence par le plan du cours ou passe directement à l’Analyse en direct.

```sh
npm test       # Tests Vitest
npm run build  # Build de production
```

## Installer sur un téléphone

Ouvre [Behind the Keys](https://behind-the-keys.vercel.app/) en ligne. Sur iOS, utilise **Partager → Sur l’écran d’accueil** dans Safari. Sur Android, ouvre le menu de Chrome et choisis **Installer l’application** ou **Ajouter à l’écran d’accueil**. Laisse la page ouverte le temps du premier chargement pour que l’application et les sons soient disponibles hors ligne.

## Contribuer

Le projet utilise Next.js, TypeScript, Zustand et Tone.js. Le [glossaire](GLOSSARY.md) explique le vocabulaire musical et la [documentation d’architecture](docs/agents/architecture.md) décrit le code. Les conventions de contribution et de commit figurent dans [AGENTS.md](AGENTS.md).

## Licence

Le code du projet est sous [licence MIT](LICENSE). Le navigateur charge les [échantillons du Salamander Grand Piano](https://github.com/Tonejs/audio/tree/master/salamander) depuis le serveur de Tone.js.
