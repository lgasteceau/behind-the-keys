# Documentation du domaine

## Avant d’explorer le code

- Lire le [glossaire](../../GLOSSARY.md) et les décisions de `docs/adr/` qui concernent le sujet.
- Employer le vocabulaire du glossaire dans les tickets, propositions et noms de tests.
- Signaler explicitement les propositions qui contredisent une décision d’architecture existante.

## Modèle musical du MVP

- Le MIDI encode les hauteurs avec des entiers de `0` à `127`. Le clavier du laboratoire affiche uniquement `48` (`C3`) à `71` (`B4`), soit 24 touches. Sur écran étroit, chacune des deux octaves peut être cadrée au sein du même clavier. Un numéro MIDI supplémentaire vaut un demi-ton.
- Une touche MIDI reste affichée comme enfoncée tant qu’une entrée ou un canal la joue. Un `noteOn` de vélocité zéro équivaut à un `noteOff`. Les notes hors de la plage visible restent audibles.
- Sur le clavier d’ordinateur, chaque touche associée déclenche une attaque à la frappe et reste affichée comme enfoncée jusqu’au relâchement. Une même hauteur reste surlignée tant qu’au moins une entrée la maintient.
- La notation interne emploie `C, C#, D, D#, E, F, F#, G, G#, A, A#, B`. Le numéro d’octave change au `C`, par exemple `B3` (`59`) puis `C4` (`60`).
- Les intervalles se mesurent en demi-tons. Pour un déplacement signé, soustraire la hauteur de départ de la hauteur d’arrivée.
- Les rôles harmoniques sont `root` (fondamentale), `third` (tierce) et `fifth` (quinte). En position fondamentale, les écarts consécutifs sont `+4, +3` pour une triade majeure et `+3, +4` pour une triade mineure.
- Le renversement `0` conserve les trois notes dans l’ordre fondamentale, tierce, quinte. Le renversement `1` monte la fondamentale d’une octave. Le renversement `2` monte la fondamentale et la tierce d’une octave. Le résultat est ordonné du grave à l’aigu, avec les rôles d’origine.
- Un degré désigne une position par rapport à la tonique, comme `I`, `IV` ou `V`. Un rôle harmonique désigne une position dans l’accord.
- Dans la progression Do majeur → Fa majeur, le Do commun reste à la même hauteur (`C4`). Le deuxième renversement de Fa majeur réduit les autres déplacements à `E4 → F4` (+1) et `G4 → A4` (+2).
- Dans la portée Rayons X, les chiffres arabes indiquent les degrés des notes mesurés depuis Do, y compris les degrés altérés comme `♭3`. Les chiffres romains `I` et `IV` identifient les deux accords de la progression.
- Un ton vaut deux demi-tons. Mi–Fa et Si–Do forment chacun un demi-ton, entre deux touches blanches contiguës.
- La gamme majeure suit les pas 2, 2, 1, 2, 2, 2, 1. Elle choisit sept hauteurs dans l’octave, puis répète sa tonique à l’octave supérieure. La tierce mineure vaut trois demi-tons, la tierce majeure quatre et la quinte juste sept.
- Un défi compare l’ensemble des notes actives aux hauteurs MIDI attendues, octave comprise. Les touches de l’écran permettent d’ajouter ou de retirer des notes. Au MIDI, les notes jouées s’ajoutent à la sélection pour les intervalles et la gamme. Tenir ensemble les notes cibles valide aussi le défi, y compris pour les accords.
- En tonalité majeure, I, IV et V sont des triades majeures. I est la tonique, IV la sous-dominante et V la dominante. La cadence V → I résout l’attente créée par la dominante.
- Un arpège joue successivement les notes d’un accord. Un accord plaqué les présente simultanément. Dans un symbole comme `Dm7/C`, la note après la barre oblique indique la basse. La septième est le rôle `seventh`.
- Dans le Prélude, une note immobile conserve exactement la même hauteur MIDI entre deux mesures voisines, même si son rôle harmonique change.

## Couleurs et improvisation

- Un accord de septième ajoute le rôle `seventh` à la triade. En position fondamentale, les écarts successifs sont `+4, +3, +4` pour `maj7`, `+3, +4, +3` pour `m7` et `+4, +3, +3` pour la dominante `7`.
- Les dispositions de la cadence Dm7 → G7 → Cmaj7 gardent deux hauteurs communes à chaque transition.
- La pentatonique majeure retient les degrés 1, 2, 3, 5 et 6 de la gamme majeure, soit les décalages `0, +2, +4, +7, +9` depuis la tonique. Le laboratoire met en évidence Do, Ré, Mi, Sol et La entre C4 et A4 pendant l’improvisation.

## Répertoire

- Une formule du Répertoire donne les décalages en demi-tons depuis la fondamentale ou la tonique. Elle commence à zéro. Les arcs mesurent l’écart entre les notes voisines de la disposition affichée.
- Un accord suspendu remplace la tierce par une seconde majeure (`sus2`) ou une quarte juste (`sus4`). Les accords de septième admettent un troisième renversement, avec la septième à la basse.
- Les gammes du Répertoire regroupent les gammes tonales, les gammes d’improvisation et de blues, et les modes. Chaque formule se termine par le retour à la tonique à l’octave supérieure (+12 demi-tons). La mineure mélodique suit sa forme ascendante.

## Analyse en direct

- La classe de hauteur est le reste de la division du numéro MIDI par 12, avec Do à 0. La reconnaissance compare les classes de hauteur, regroupe les doublures d’octave et attribue un rôle à chaque hauteur jouée. La note la plus grave détermine le renversement, y compris le troisième lorsqu’une septième est à la basse.
- Une triade diminuée comporte une tierce mineure et une quinte diminuée. Un accord est identifié lorsque toutes les classes attendues sont présentes. Deux hauteurs donnent leur intervalle réel en demi-tons, octave comprise.
- La tonalité estimée s’appuie sur les trois à six derniers accords enregistrés. La compatibilité des qualités avec les degrés et les résolutions de dominante orientent l’estimation. À score égal entre les modes majeur et mineur, l’estimation privilégie le majeur. Les accords chromatiques gardent leur symbole et leur degré reste indéterminé.

## Notation affichée

- En notation Do Ré Mi, les noms de notes sont Do, Ré, Mi, Fa, Sol, La et Si. En notation anglo-saxonne, les mêmes hauteurs s’affichent C, D, E, F, G, A et B. Les deux conventions conservent le numéro d’octave et l’altération. La préférence règle les noms affichés indépendamment de la langue de l’interface. Le MIDI reste la référence pour jouer et comparer les hauteurs.
