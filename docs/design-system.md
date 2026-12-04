# Behind the Keys — Design system

## Références mesurées

Relevé dans le navigateur intégré le 4 décembre 2026, sur les thèmes clairs. Les couleurs viennent des propriétés CSS et des styles calculés. Les captures JPEG documentent la composition.

| Élément | How It’s Wired | Well-Structured Queries |
| --- | --- | --- |
| Fond et surfaces | Fond `#f6eddd`, fond secondaire `#efe3d1`, surface `#f9f2e5`, barre de vue `#faf4e9f7` | Fond `#f3f0e9`, canvas `#f5f2eb`, surface `#fbfaf6` |
| Texte | Encre `#4f535b`, titres et sélection `#18213d`, onglet inactif calculé `#686c73` | Encre `#1f1d1a`, secondaire `#47443e`, discret `#898478` |
| Filets et grille | Filets `#cec0ad` et `#e2d7c7`. La barre de vue a un filet mesuré de **1,5 px** | Filet de **1 px** `#e5e0d5` au-dessus de la barre d’étapes et autour du panneau. Grille `#1f1d1a0e` et `#1f1d1a1a` |
| Typographie | Sofia Sans, corps 16 px/400. Titre Sofia Sans Semi Condensed 22 px/600, interligne 25 px, approche +2,42 px. Titre du panneau 21/26 px, 700. Données en JetBrains Mono | Inter Variable, corps 14/21 px, 400. Titre de l’étape 20/24 px, 700, approche −0,6 px. Fil d’Ariane 13,5/20,25 px. Données en JetBrains Mono Variable |
| Espacements | Barre de vue avec retrait interne 4 px et écart 2 px. Onglets à 40 px de haut, espacés de 22 px | Barre d’étapes de 49 px, retrait interne 7 × 10 px. Fil d’Ariane avec écart 8 px. Panneau de texte avec retraits 14/16/16 px |
| Navigation et titre | Onglets transparents, 15,5 px, graisse 500 → 700 et soulignement via pseudo-élément de 4,5 px. Titre de marque sur le fond général, sans cadre. Le point médian `·` rythme la devise sous le titre. La barre basse observée utilise des icônes ou des boutons | Étapes alignées sous le canvas avec numéro actif et traits entre les étapes. Le titre d’étape se trouve dans le panneau latéral. La légende et les indications de manipulation sont sur le canvas, avec des points médians `·` entre les indications |

[How It’s Wired](https://how-its-wired.vercel.app/) · [Well-Structured Queries](https://well-structured-queries.vercel.app/app-db/1)

Les captures de travail de How It’s Wired, Well-Structured Queries et de l’état initial de Behind the Keys sont conservées localement dans `.scratch/da-references/`.

## Application à Behind the Keys

Le titre de la leçon repose sur le fond général. Le clavier et la portée occupent la planche quadrillée. Les filets alignent le bandeau, les onglets et la barre d’actions. Les valeurs sont définies dans `src/app/globals.css`.

| Usage | Valeur |
| --- | --- |
| Fond général, planche, touche blanche | `#f3f0e9`, `#f8f6f0`, `#fffdf9` |
| Texte, texte secondaire, filets | `#1f1d1a`, `#625d52`, `#d5cfc2` |
| Grille du laboratoire | Maille 24 px, repère majeur 120 px. Traits 1 px à 5,5 % et 10 % d’encre |
| Typographie | Geist Sans, titre 34–56 px/600 avec approche −0,04 em, description 14–16 px. Geist Mono pour la progression, les notes, rôles, intervalles et degrés |
| Rythme | Unité de 4 px. Espacements usuels de 8, 12, 16, 24 et 32 px. Marges latérales fluides de 16 à 72 px |
| Contrôles | Onglets plats, soulignement actif de 2 px, focus de 2 px. Barre basse avec filet de 1 px et point médian entre l’accord et l’écoute sur écran large |
| Rôles | Fondamentale `#2563eb`, tierce `#d97706`, quinte `#059669`. La couleur souligne les touches et les données de l’analyse. Les symboles et libellés identifient les rôles |
| Mouvement | Arcs, repères et têtes de notes animés sur 240 ms. Position finale immédiate avec la préférence de mouvement réduit |

La vue Partition utilise une portée monochrome. Rayons X relie ses notes aux rôles et degrés. Sur écran étroit en portrait, les commandes de jeu et d’écoute se répartissent sur plusieurs lignes. Le MIDI et la réinitialisation sont accessibles depuis les réglages. Le clavier garde ses touches à l’échelle de jeu avec deux boutons de cadrage par octave. Le résumé de la leçon permet de déplier l’explication sur mobile.

En paysage jusqu’à 500 px de hauteur, le laboratoire affiche les deux octaves sur toute la largeur de la planche. Le clavier et les arcs partagent la hauteur disponible entre l’en-tête compact et la barre d’actions de 45 px. Le bouton « Consigne » déplie l’explication et le défi au-dessus de la planche.

L’accueil réutilise la planche quadrillée et le filet de 1 px pour introduire le cours. Le plan reprend les titres, les numéros et les coches du sommaire.

La page 404 reprend cette planche et propose un lien direct vers l’accueil. La carte de partage utilise la grille du laboratoire et les trois couleurs de la triade de Do majeur. Son piano blanc sur carré noir arrondi est aussi le pictogramme de l’en-tête, du favicon et des icônes d’installation.

Au clavier, Tab entre dans le piano et les flèches gauche et droite parcourent les notes dans l’ordre chromatique. Échap ferme les panneaux modaux et rend le focus au bouton qui les a ouverts. Le contour de focus de la touche reste visible sur les touches blanches, noires et colorées.

Pendant l’écoute, la touche qui attaque prend un fond `#18181B`, un filet intérieur clair et un libellé légèrement abaissé. Les autres touches de la sélection gardent leur teinte pastel. L’état d’écoute change sans transition pour suivre les notes rapides.
