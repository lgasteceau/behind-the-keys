# Architecture du MVP

- `src/app/` contient le point d’entrée Next.js App Router, les métadonnées, les polices Geist et la feuille globale Tailwind CSS.
- `src/lib/musicTheory.ts` porte le modèle musical pur et `src/lib/musicTheory.test.ts` vérifie son interface publique avec Vitest. Le modèle traite les hauteurs MIDI valides.
- `src/lib/audioEngine.ts` démarre Tone.js au premier geste et charge le sampler Salamander Grand Piano avec une légère réverbération. Les frappes reçues pendant le chargement restent silencieuses. L’écoute plaquée ou arpégée démarre dès que les échantillons sont prêts. Une nouvelle interaction audio peut relancer le chargement après un échec.
- Le moteur programme les attaques successives d’après l’horloge du contexte audio. Le rendu publie les hauteurs en cours d’écoute dans `soundingMidis` au prochain rafraîchissement du navigateur. Les traits d’une lecture séquentielle s’éteignent avant l’attaque suivante, même quand les notes résonnent encore. Réinitialiser, effacer ou changer de leçon ou d’onglet annule les attaques en attente et efface les touches allumées.
- `src/lib/useMidi.ts` demande l’accès aux entrées Web MIDI sur action de l’utilisateur, suit les notes enfoncées par port et canal, et transmet à la page les attaques avec les notes maintenues au même instant pour l’audio et la validation.
- `src/lib/useComputerKeyboard.ts` traduit les positions physiques du clavier d’ordinateur en numéros MIDI. La page réunit les notes maintenues des deux entrées pour le SVG et transmet les attaques au même moteur audio.
- `src/components/PianoKeyboard.tsx` et `src/components/IntervalArcs.tsx` partagent les coordonnées de `pianoGeometry.ts` dans un seul SVG. Dans les leçons d’intervalle, le clavier trace l’arc lorsque deux notes sont sélectionnées. La page compose les vues du clavier et de la portée avec la barre de commandes.
- `src/data/curriculum.ts` décrit les chapitres, les exemples et les hauteurs cibles des défis. `src/data/i18n.ts` fournit les textes du cours par identifiant de chapitre ou de leçon et les libellés de l’interface en français et en anglais. Le store Zustand valide la sélection de notes, conserve les réussites dans `localStorage` et pilote le mode de visualisation. La sélection alimente le clavier et l’écoute.
- `src/components/VoiceLeading.tsx` affiche les déplacements calculés par le modèle musical entre Do majeur et le deuxième renversement de Fa majeur. Ce bandeau sert de référence pendant l’exploration des autres renversements. `src/components/Score.tsx` dispose la triade sur une portée SVG et affiche en Rayons X le rôle et le degré de chaque note.
- `src/app/globals.css` définit les jetons du [design system](../design-system.md). Les vues Clavier et Partition partagent le même quadrillage et la même lecture des rôles harmoniques.
- `src/components/Header.tsx` affiche l’explication, le défi et la navigation vers la leçon suivante. `src/components/LessonDrawer.tsx` contient le sommaire modal avec le repère de la leçon courante et les réussites.

- Le chapitre 3 utilise deux défis de parcours. Le store valide l’exploration de I, IV et V suivie d’une sélection V → I, puis la consultation des quatre mesures du Prélude en Rayons X. La lecture automatique de la cadence anime la sélection du laboratoire sans alimenter le défi.
- Les données du Prélude définissent les cinq hauteurs de chaque disposition et l’ordre des seize attaques. Le moteur joue ces attaques avec le sampler Salamander. La portée du Prélude superpose les hauteurs en Rayons X et signale les notes communes avec la mesure précédente, octave comprise.

- Les leçons du chapitre 4 partagent les accords de septième du modèle musical entre le clavier, la portée et l’audio. Le store valide l’ajout d’une septième au clavier et la cadence jouée dans l’ordre. Les dispositions de la cadence gardent deux notes communes par transition.
- La boucle Cmaj7 → Am7 → Fmaj7 → G7 utilise le même sampler que le clavier. La page interrompt l’accompagnement en quittant la leçon ou en réinitialisant l’exercice. Le store compte les hauteurs distinctes de la pentatonique uniquement pendant la lecture de la boucle.

## Analyse en direct

- `src/components/Header.tsx` bascule entre le cours et `src/components/LiveAnalyzer.tsx`. La page partage la connexion MIDI, le clavier d’ordinateur et le moteur audio entre les deux modes. Le laboratoire réutilise le clavier SVG, ses arcs, la portée et la barre de sélection des vues.
- `src/store/useLiveAnalyzerStore.ts` conserve le maintien, la vue et les six derniers accords enregistrés pendant la session. La frise affiche les quatre plus récents. Vider la frise réinitialise l’historique et l’estimation de tonalité. Effacer retire les notes sélectionnées à l’écran et les entrées physiques suivent leurs relâchements. Une attaque MIDI désactive le maintien à l’écran.
- `identifyChord` et `inferProgressionDegrees` calculent la lecture harmonique sans dépendre de l’interface. Les notes MIDI hors du clavier visuel participent aussi à la reconnaissance et peuvent apparaître sur la portée.

## Répertoire

- `src/components/RepertoireView.tsx` réutilise le clavier SVG, ses arcs et le sampler Salamander. La navigation passe par l’en-tête. Le MIDI et le clavier d’ordinateur jouent les notes et les signalent sur le clavier visuel.
- `src/lib/musicTheory.ts` définit le catalogue bilingue et calcule les dispositions des accords. Le Répertoire transpose chaque formule vers la fondamentale sélectionnée. Si un renversement dépasse Si4, toute la disposition descend d’une octave pour préserver l’ordre des voix.
- Les cartes jouent les accords ensemble et les intervalles et gammes note à note. Les commandes permettent les deux écoutes pour chaque entrée. Un changement de sélection interrompt les attaques encore à venir.

## Réglages

- Le panneau modal `src/components/SettingsPanel.tsx` est accessible depuis l’en-tête du cours et de l’analyse en direct. Le guide AZERTY et QWERTY utilise la même table de positions physiques que `useComputerKeyboard`.
- `useMusicStore` charge et conserve la langue, la notation et le volume principal dans `localStorage`. Le sélecteur FR · EN applique la notation par défaut de la langue choisie. Le panneau Réglages permet ensuite de modifier la notation indépendamment. `src/lib/noteDisplay.ts` met en forme les noms des notes et les symboles d’accord à l’affichage. Les libellés de la frise sont reconstruits à partir des données harmoniques et suivent la langue et la notation courantes.
- Le tempo global est conservé avec les préférences dans `localStorage`. Il vaut 90 BPM par défaut et se règle entre 50 et 160 dans Réglages, dans le Répertoire et dans la barre de la leçon d’improvisation.
- Le moteur programme les lectures sur l’horloge audio. Au début de chaque étape, il calcule sa durée à partir du tempo courant. Les arpèges et les gammes avancent en doubles croches, les cadences à deux temps par accord et la boucle d’improvisation à quatre temps par accord. Quitter une lecture annule les attaques encore à venir.
- Le niveau principal est appliqué au gain en sortie de la réverbération du sampler. Il s’applique aux notes seules, aux accords et aux accompagnements, y compris si le volume est choisi avant le chargement du piano.

## Accueil et navigation du cours

- La page ouvre `CourseHome` à chaque chargement. Son bouton reprend à la première leçon sans coche dans la progression locale, ou à la première leçon si toutes sont réussies. Les liens du plan ouvrent directement chaque leçon.
- `CourseOutline` rend les mêmes chapitres, leçons et réussites dans l’accueil et dans le sommaire modal. Précédente suit l’ordre du programme. Le bouton de leçon suivante apparaît après réussite.
- Les réglages de l’en-tête donnent accès au MIDI et à la réinitialisation de l’exercice. À faible largeur, le clavier conserve un seul SVG et son cadrage mobile permet d’accéder aux deux octaves. La portée utilise son propre dimensionnement.

## Installation et fonctionnement hors ligne

- Le manifeste référence les icônes PWA 192 × 192 et 512 × 512. Next.js les génère avec le favicon 32 × 32 et l’icône Apple 180 × 180 à partir du composant `PianoMark`, que partagent l’en-tête et la carte de partage. Le composant `ServiceWorker` enregistre `public/sw.js` au montage en production.
- Le service worker privilégie le réseau pour la navigation et conserve la dernière page d’accueil dont les fichiers JavaScript, CSS et polices préchargées sont en cache. Les leçons, le Répertoire et l’analyse partagent cette page.
- `public/piano-samples.json` fournit la liste des échantillons au moteur audio et au service worker. Le premier chargement en ligne prépare le cache audio pour les sessions hors ligne.
- Les routes `opengraph-image` et `twitter-image` partagent le rendu PNG 1200 × 630 de la carte en anglais. Next.js génère les deux images et leurs balises au build.
