# Issue tracker : Markdown local

Les issues et spécifications du projet sont des fichiers Markdown dans `.scratch/`.

## Conventions

- Un dossier par fonctionnalité : `.scratch/<feature-slug>/`.
- Spécification : `.scratch/<feature-slug>/spec.md`.
- Une issue par fichier : `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numéroté à partir de `01`.
- L’état de triage figure dans une ligne `Status:` en haut de chaque issue ; les valeurs sont définies dans `triage-labels.md`.
- Les commentaires et échanges sont ajoutés en bas du fichier sous `## Comments`.

## Publication et lecture

Pour publier, créer le fichier approprié sous `.scratch/<feature-slug>/`, en créant le dossier si nécessaire. Pour consulter une issue, lire le fichier indiqué par son chemin ou son numéro.

## Wayfinding

- Carte : `.scratch/<effort>/map.md`.
- Ticket enfant : `.scratch/<effort>/issues/NN-<slug>.md`, avec une ligne `Type:` (`research`, `prototype`, `grilling` ou `task`) et une ligne `Status:` (`claimed` ou `resolved`).
- Dépendances : une ligne `Blocked by: NN, NN`. Le ticket est débloqué lorsque tous les tickets cités sont `resolved`.
- Prochain ticket : le premier par numéro qui est ouvert, débloqué et non attribué.
- Attribution : enregistrer `Status: claimed` avant de commencer.
- Résolution : ajouter la réponse sous `## Answer`, enregistrer `Status: resolved`, puis ajouter un résumé et un lien dans les décisions de `map.md`.
